from datetime import datetime, timedelta
from decimal import Decimal
from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from apps.grounds.models import GroundSport
from .models import TimeSlot


def _to_local_datetime(slot_date, time_value):
    """Combine a date + time into a timezone-aware local datetime for accurate comparisons."""
    naive_dt = datetime.combine(slot_date, time_value)
    return timezone.make_aware(naive_dt, timezone.get_current_timezone())


class SlotService:
    """Shared slot management and pricing resolution for Player, Owner, and Host modules."""

    @staticmethod
    def release_expired_reservations(ground=None):
        """
        Free slots locked by abandoned checkout attempts.
        When a player creates a booking, slots stay RESERVED for 15 minutes until payment.
        If they never pay, this method marks those expired bookings as EXPIRED and makes
        both the primary slot and any multi-hour extra_slots AVAILABLE again.
        """
        from apps.bookings.models import Booking

        now = timezone.now()
        expired_qs = Booking.objects.filter(
            status=Booking.Status.AWAITING_PAYMENT,
            expires_at__isnull=False,
            expires_at__lt=now,
        )
        if ground is not None:
            expired_qs = expired_qs.filter(ground=ground)

        # Collect both primary slot IDs and extra multi-hour slot IDs linked to expired bookings
        primary_ids = list(expired_qs.values_list("slot_id", flat=True))
        extra_ids = list(expired_qs.values_list("extra_slots__id", flat=True))
        slot_ids = [sid for sid in set(primary_ids + extra_ids) if sid is not None]

        if not slot_ids and not expired_qs.exists():
            return

        with transaction.atomic():
            expired_qs.update(status=Booking.Status.EXPIRED, updated_at=now)
            if slot_ids:
                TimeSlot.objects.filter(
                    id__in=slot_ids, status=TimeSlot.Status.RESERVED
                ).update(status=TimeSlot.Status.AVAILABLE, updated_at=now)

    @staticmethod
    def get_effective_price(slot: TimeSlot, sport_id=None) -> Decimal:
        """
        Resolve slot price in priority order:
        1) Slot-specific custom override (e.g. peak night pricing)
        2) GroundSport effective price for the requested or slot sport
        3) Fallback to the ground's first configured sport
        """
        if slot.price_override is not None:
            return slot.price_override

        target_sport_id = sport_id or slot.sport_id
        if target_sport_id:
            gs = GroundSport.objects.filter(ground_id=slot.ground_id, sport_id=target_sport_id).first()
            if gs:
                return gs.effective_price

        first_gs = GroundSport.objects.filter(ground_id=slot.ground_id).order_by("id").first()
        return first_gs.effective_price if first_gs else Decimal("0.00")

    @staticmethod
    def is_slot_in_past(slot: TimeSlot) -> bool:
        now_local = timezone.localtime(timezone.now())
        return _to_local_datetime(slot.slot_date, slot.start_time) <= now_local

    @staticmethod
    def check_overlap(ground_id, slot_date, start_time, end_time, sport_id=None, exclude_slot_id=None):
        """
        Two time ranges [A_start, A_end) and [B_start, B_end) overlap if:
        A_start < B_end AND A_end > B_start.
        """
        qs = TimeSlot.objects.filter(
            ground_id=ground_id,
            slot_date=slot_date,
            start_time__lt=end_time,
            end_time__gt=start_time,
        )
        if sport_id:
            # General slots (sport=None) share the pitch with every sport, so check both
            qs = qs.filter(Q(sport_id=sport_id) | Q(sport__isnull=True))
        if exclude_slot_id:
            qs = qs.exclude(id=exclude_slot_id)
        if qs.exists():
            raise ValidationError("This time slot overlaps with an existing slot for this ground.")

    @staticmethod
    def has_active_booking(slot: TimeSlot) -> bool:
        from apps.bookings.models import Booking

        return (
            Booking.objects.filter(
                Q(slot=slot) | Q(extra_slots=slot),
                status__in=[
                    Booking.Status.PENDING,
                    Booking.Status.AWAITING_PAYMENT,
                    Booking.Status.CONFIRMED,
                ],
            )
            .distinct()
            .exists()
        )

    @classmethod
    def create_slot(cls, *, ground, slot_date, start_time, end_time, sport=None, status=TimeSlot.Status.AVAILABLE, notes=""):
        if end_time <= start_time:
            raise ValidationError("End time must be after start time.")
        if status in (TimeSlot.Status.BOOKED, TimeSlot.Status.RESERVED):
            raise ValidationError("Cannot manually create a slot in booked or reserved state.")
        cls.check_overlap(
            ground.id,
            slot_date,
            start_time,
            end_time,
            sport_id=sport.id if sport else None,
        )
        return TimeSlot.objects.create(
            ground=ground,
            sport=sport,
            slot_date=slot_date,
            start_time=start_time,
            end_time=end_time,
            status=status,
            notes=notes,
        )

    @classmethod
    def update_slot(cls, slot: TimeSlot, **data):
        if cls.has_active_booking(slot):
            raise ValidationError(
                "Cannot modify or block a slot that has an active or confirmed booking."
            )
        new_date = data.get("slot_date", slot.slot_date)
        new_start = data.get("start_time", slot.start_time)
        new_end = data.get("end_time", slot.end_time)
        new_sport = data.get("sport", slot.sport)
        new_status = data.get("status", slot.status)

        if new_end <= new_start:
            raise ValidationError("End time must be after start time.")
        if new_status in (TimeSlot.Status.BOOKED, TimeSlot.Status.RESERVED):
            raise ValidationError("Slot cannot be manually marked as booked or reserved.")

        cls.check_overlap(
            slot.ground_id,
            new_date,
            new_start,
            new_end,
            sport_id=new_sport.id if new_sport else None,
            exclude_slot_id=slot.id,
        )
        for field in ("slot_date", "start_time", "end_time", "sport", "status", "notes", "price_override"):
            if field in data:
                setattr(slot, field, data[field])
        slot.save()
        return slot

    @classmethod
    def bulk_generate_slots(
        cls,
        *,
        ground,
        start_date,
        end_date,
        open_hour: int,
        close_hour: int,
        duration_minutes: int = 60,
        sport=None,
    ):
        if end_date < start_date or (end_date - start_date).days > 31:
            raise ValidationError("Date range must be between 1 and 31 days.")
        if close_hour <= open_hour:
            raise ValidationError("Closing hour must be after opening hour.")

        created = []
        skipped = 0
        current_date = start_date
        while current_date <= end_date:
            cursor = datetime.combine(current_date, datetime.min.time()) + timedelta(hours=open_hour)
            limit = datetime.combine(current_date, datetime.min.time()) + timedelta(hours=close_hour)
            while cursor + timedelta(minutes=duration_minutes) <= limit:
                s_time = cursor.time()
                e_time = (cursor + timedelta(minutes=duration_minutes)).time()
                try:
                    slot = cls.create_slot(
                        ground=ground,
                        slot_date=current_date,
                        start_time=s_time,
                        end_time=e_time,
                        sport=sport,
                    )
                    created.append(slot)
                except ValidationError:
                    skipped += 1
                cursor += timedelta(minutes=duration_minutes)
            current_date += timedelta(days=1)
        return created, skipped
