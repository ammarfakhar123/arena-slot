from datetime import datetime, timedelta
from django.conf import settings
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import APIException, PermissionDenied, ValidationError
from apps.grounds.models import Ground, GroundSport, Sport
from apps.slots.models import TimeSlot
from apps.slots.services import SlotService
from .models import Booking


def _to_local_datetime(slot_date, time_value):
    """Combine date and time into timezone-aware local datetime."""
    return timezone.make_aware(datetime.combine(slot_date, time_value), timezone.get_current_timezone())


class SlotConflictError(APIException):
    status_code = 409
    default_detail = "This time slot is no longer available. Please select another slot."
    default_code = "slot_conflict"


class BookingService:
    """Transactional booking creation, completion syncing, and policy-driven cancellation."""

    @staticmethod
    def sync_completed_bookings(queryset=None):
        """Automatically mark confirmed bookings as 'completed' once their last slot finishes."""
        now_local = timezone.localtime(timezone.now())
        qs = queryset if queryset is not None else Booking.objects.all()
        candidates = qs.filter(status=Booking.Status.CONFIRMED).select_related("slot").prefetch_related("extra_slots")

        to_complete = []
        for booking in candidates:
            last_slot = booking.all_slots()[-1]
            if _to_local_datetime(last_slot.slot_date, last_slot.end_time) <= now_local:
                to_complete.append(booking.id)

        if to_complete:
            Booking.objects.filter(id__in=to_complete).update(
                status=Booking.Status.COMPLETED, updated_at=timezone.now()
            )

    @staticmethod
    def _validate_slots_for_booking(locked_slots):
        """Verify all requested hours are active, unbooked, and share the same ground & date."""
        primary_slot = locked_slots[0]
        ground = primary_slot.ground

        if ground.approval_status != Ground.ApprovalStatus.APPROVED or not ground.is_active:
            raise ValidationError("This ground is not currently available for booking.")

        for slot in locked_slots:
            if slot.ground_id != ground.id or slot.slot_date != primary_slot.slot_date:
                raise ValidationError("All selected hours must belong to the same ground and date.")
            if SlotService.is_slot_in_past(slot):
                raise ValidationError("Past time slots cannot be booked.")
            if slot.status != TimeSlot.Status.AVAILABLE or SlotService.has_active_booking(slot):
                raise SlotConflictError()

    @staticmethod
    def _resolve_target_sport(ground, primary_slot, sport_id):
        """Determine which sport is being booked and verify the ground supports it."""
        if sport_id:
            target_sport = get_object_or_404(Sport, id=sport_id)
        elif primary_slot.sport:
            target_sport = primary_slot.sport
        else:
            first_gs = GroundSport.objects.filter(ground=ground).select_related("sport").first()
            if not first_gs:
                raise ValidationError("This ground has no configured sport pricing.")
            target_sport = first_gs.sport

        if not GroundSport.objects.filter(ground=ground, sport=target_sport).exists():
            raise ValidationError("Selected sport is not offered at this ground.")
        return target_sport

    @classmethod
    def create_booking(
        cls, *, player, slot_id: int, slot_ids: list[int] | None = None, sport_id: int | None = None
    ) -> Booking:
        """
        Reserve 1 to 3 time slots atomically in AWAITING_PAYMENT status.
        Uses DB row locking (select_for_update) inside transaction.atomic() so two players
        clicking "Book" at the exact same millisecond cannot reserve the same slot.
        """
        if player.role != "player":
            raise PermissionDenied("Only Player accounts can create ground bookings.")

        player.refresh_from_db(fields=["is_suspended", "booking_limit"])

        # Free any abandoned holds before checking suspended booking quota
        SlotService.release_expired_reservations()

        if getattr(player, "is_suspended", False):
            limit = int(getattr(player, "booking_limit", 1))
            if limit <= 0:
                raise PermissionDenied(
                    "Your account is currently suspended from making new bookings. Submit an appeal from your profile."
                )
            active_count = Booking.objects.filter(
                player=player,
                status__in=[
                    Booking.Status.PENDING,
                    Booking.Status.AWAITING_PAYMENT,
                    Booking.Status.CONFIRMED,
                ],
            ).count()
            if active_count >= limit:
                raise PermissionDenied(
                    f"Suspended accounts are limited to {limit} active booking(s). Complete existing bookings or submit an appeal."
                )

        # Preserve order while removing duplicate slot IDs (dict.fromkeys keeps insertion order)
        target_ids = list(dict.fromkeys(slot_ids or [slot_id]))
        if not target_ids:
            raise ValidationError("Select at least one time slot.")
        if len(target_ids) > 3:
            raise ValidationError("Maximum 3 hours can be booked in a single reservation.")

        with transaction.atomic():
            # Row-level lock: blocks concurrent booking transactions on these slots until commit
            locked_slots = list(
                TimeSlot.objects.select_for_update()
                .select_related("ground", "sport")
                .filter(id__in=target_ids)
                .order_by("start_time")
            )
            if len(locked_slots) != len(target_ids):
                raise ValidationError("One or more selected time slots do not exist.")

            cls._validate_slots_for_booking(locked_slots)

            primary_slot = locked_slots[0]
            ground = primary_slot.ground
            target_sport = cls._resolve_target_sport(ground, primary_slot, sport_id)

            total_amount = sum(
                SlotService.get_effective_price(s, sport_id=target_sport.id) for s in locked_slots
            )
            ttl_minutes = settings.ARENASLOT_CONFIG["SLOT_RESERVATION_MINUTES"]
            expires_at = timezone.now() + timedelta(minutes=ttl_minutes)

            booking = Booking.objects.create(
                player=player,
                ground=ground,
                sport=target_sport,
                slot=primary_slot,
                duration_hours=len(locked_slots),
                status=Booking.Status.AWAITING_PAYMENT,
                total_amount=total_amount,
                expires_at=expires_at,
            )
            # Store hours 2 and 3 (if multi-hour booking) in the extra_slots M2M table
            if len(locked_slots) > 1:
                booking.extra_slots.set(locked_slots[1:])

            TimeSlot.objects.filter(id__in=target_ids).update(
                status=TimeSlot.Status.RESERVED, updated_at=timezone.now()
            )
            return booking

    @classmethod
    def cancel_booking(cls, *, booking: Booking, actor, reason: str = "") -> Booking:
        """
        Cancel a booking, release future slots back to AVAILABLE, and mark successful payments REFUNDED.
        Players must give at least CANCELLATION_HOURS_BEFORE_SLOT notice for confirmed bookings.
        """
        from apps.accounts.permissions import user_can_manage_ground
        from apps.payments.models import Payment

        is_player_owner = booking.player_id == actor.id
        is_facility_manager = user_can_manage_ground(actor, booking.ground)
        if not (is_player_owner or is_facility_manager):
            raise PermissionDenied("You are not authorized to cancel this booking.")

        if booking.status not in (
            Booking.Status.PENDING,
            Booking.Status.AWAITING_PAYMENT,
            Booking.Status.CONFIRMED,
        ):
            raise ValidationError(f"Booking in '{booking.status}' state cannot be cancelled.")

        # Enforce minimum notice window when a player cancels an already-confirmed booking
        if booking.status == Booking.Status.CONFIRMED and is_player_owner and not is_facility_manager:
            min_hours = settings.ARENASLOT_CONFIG["CANCELLATION_HOURS_BEFORE_SLOT"]
            slot_start = _to_local_datetime(booking.slot.slot_date, booking.slot.start_time)
            if slot_start - timezone.now() < timedelta(hours=min_hours):
                raise ValidationError(
                    f"Confirmed bookings can only be cancelled at least {min_hours} hours before start time."
                )

        with transaction.atomic():
            locked_booking = (
                Booking.objects.select_for_update()
                .select_related("slot")
                .prefetch_related("extra_slots")
                .get(id=booking.id)
            )
            slot_ids_to_lock = [s.id for s in locked_booking.all_slots()]
            locked_slots = list(TimeSlot.objects.select_for_update().filter(id__in=slot_ids_to_lock))

            locked_booking.status = Booking.Status.CANCELLED
            locked_booking.cancellation_reason = reason
            locked_booking.cancelled_at = timezone.now()
            locked_booking.save(
                update_fields=["status", "cancellation_reason", "cancelled_at", "updated_at"]
            )

            for ls in locked_slots:
                if not SlotService.is_slot_in_past(ls):
                    ls.status = TimeSlot.Status.AVAILABLE
                    ls.save(update_fields=["status", "updated_at"])

            Payment.objects.filter(
                booking=locked_booking, status=Payment.Status.SUCCESSFUL
            ).update(status=Payment.Status.REFUNDED, updated_at=timezone.now())

            return locked_booking
