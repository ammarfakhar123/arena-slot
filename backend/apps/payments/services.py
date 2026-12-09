from datetime import timedelta
from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError
from apps.bookings.models import Booking
from apps.slots.models import TimeSlot
from apps.slots.services import SlotService
from .adapters import get_easypaisa_adapter
from .models import Payment


BLUE_TICK_MONTHLY_PRICE_PKR = Decimal("100.00")


class PaymentService:
    """Server-side payment initiation and idempotent verification."""

    @classmethod
    def initiate_booking_payment(cls, *, player, booking_id: int, idempotency_key: str, phone: str = ""):
        booking = get_object_or_404(
            Booking.objects.select_related("ground", "slot", "sport"), id=booking_id
        )
        if booking.player_id != player.id:
            raise PermissionDenied("You cannot initiate payment for another user's booking.")

        SlotService.release_expired_reservations()
        booking.refresh_from_db()
        if booking.status == Booking.Status.CONFIRMED:
            existing = booking.payments.filter(status=Payment.Status.SUCCESSFUL).first()
            return existing, {"already_confirmed": True}
        if booking.status not in (Booking.Status.PENDING, Booking.Status.AWAITING_PAYMENT):
            raise ValidationError(f"Booking in '{booking.status}' state cannot be paid.")

        # Idempotency guard: if the frontend retried with the same key, return existing payment
        existing_idem = Payment.objects.filter(idempotency_key=idempotency_key).first()
        if existing_idem:
            return existing_idem, existing_idem.provider_response

        adapter = get_easypaisa_adapter()
        payment = Payment.objects.create(
            booking=booking,
            payer=player,
            payment_type=Payment.PaymentType.BOOKING,
            provider=adapter.provider_name,
            idempotency_key=idempotency_key,
            amount=booking.total_amount,
            status=Payment.Status.PENDING,
        )
        init_payload = adapter.initiate(
            transaction_id=payment.transaction_id,
            amount=str(payment.amount),
            payer_phone=phone or player.phone,
            description=f"ArenaSlot Booking {booking.booking_reference}",
        )
        payment.provider_response = init_payload
        payment.save(update_fields=["provider_response", "updated_at"])
        return payment, init_payload

    @staticmethod
    def _confirm_booking_and_revenue(payment: Payment):
        """Confirm booking, mark all its slots BOOKED, and record platform/owner revenue split."""
        booking = Booking.objects.select_for_update().prefetch_related("extra_slots").get(id=payment.booking_id)
        all_slot_ids = [s.id for s in booking.all_slots()]
        TimeSlot.objects.select_for_update().filter(id__in=all_slot_ids)

        if booking.status != Booking.Status.CONFIRMED:
            booking.status = Booking.Status.CONFIRMED
            booking.expires_at = None
            booking.save(update_fields=["status", "expires_at", "updated_at"])
            TimeSlot.objects.filter(id__in=all_slot_ids).update(
                status=TimeSlot.Status.BOOKED, updated_at=timezone.now()
            )
            from apps.revenue.services import RevenueService
            RevenueService.record_booking_revenue(booking=booking, payment=payment)

    @classmethod
    def verify_payment(
        cls,
        *,
        user,
        transaction_id: str,
        verification_token: str = "",
        simulated_outcome: str = "successful",
    ) -> Payment:
        """Verify payment with gateway adapter and activate the linked Booking or Subscription."""
        with transaction.atomic():
            # Lock payment row so duplicate verify calls cannot double-confirm or double-count revenue
            payment = (
                Payment.objects.select_for_update()
                .select_related("booking", "booking__slot", "subscription")
                .filter(transaction_id=transaction_id)
                .first()
            )
            if not payment:
                raise ValidationError("Payment transaction not found.")
            if payment.payer_id != user.id:
                raise PermissionDenied("You are not authorized to verify this payment.")

            # Idempotent guard: already finalized successfully
            if payment.status == Payment.Status.SUCCESSFUL:
                return payment

            adapter = get_easypaisa_adapter()
            result = adapter.verify(
                transaction_id=payment.transaction_id,
                verification_token=verification_token,
                amount=str(payment.amount),
                simulated_outcome=simulated_outcome,
            )
            payment.provider_response = {
                **(payment.provider_response or {}),
                "verification": result,
            }

            if result["verified"]:
                payment.status = Payment.Status.SUCCESSFUL
                payment.verified_at = timezone.now()
                payment.save(update_fields=["status", "verified_at", "provider_response", "updated_at"])

                if payment.payment_type == Payment.PaymentType.BOOKING and payment.booking_id:
                    cls._confirm_booking_and_revenue(payment)
                elif payment.payment_type == Payment.PaymentType.SUBSCRIPTION and payment.subscription_id:
                    from apps.subscriptions.services import SubscriptionService
                    SubscriptionService.activate_subscription(payment.subscription)
                elif payment.payment_type == Payment.PaymentType.VERIFICATION:
                    expires_at = timezone.now() + timedelta(days=30)
                    if payment.verified_ground_id and payment.verified_ground:
                        g = payment.verified_ground
                        g.verification_tier = "blue_monthly"
                        g.blue_tick_expires_at = expires_at
                        g.blue_tick_request_status = "approved"
                        g.save(update_fields=["verification_tier", "blue_tick_expires_at", "blue_tick_request_status", "updated_at"])
                    elif payment.verified_user_id and payment.verified_user:
                        u = payment.verified_user
                        u.verification_tier = "blue_monthly"
                        u.blue_tick_expires_at = expires_at
                        u.blue_tick_request_status = "approved"
                        u.save(update_fields=["verification_tier", "blue_tick_expires_at", "blue_tick_request_status", "updated_at"])
            else:
                payment.status = Payment.Status.FAILED
                payment.save(update_fields=["status", "provider_response", "updated_at"])

            return payment

    @classmethod
    def initiate_blue_tick_payment(cls, *, user, idempotency_key: str, ground=None, phone: str = ""):
        """Initiate a PKR 100/month Easypaisa payment to activate a Blue Verified Tick."""
        existing_idem = Payment.objects.filter(idempotency_key=idempotency_key).first()
        if existing_idem:
            return existing_idem, existing_idem.provider_response

        adapter = get_easypaisa_adapter()
        target_label = ground.name if ground else user.name
        payment = Payment.objects.create(
            payer=user,
            verified_ground=ground,
            verified_user=None if ground else user,
            payment_type=Payment.PaymentType.VERIFICATION,
            provider=adapter.provider_name,
            idempotency_key=idempotency_key,
            amount=BLUE_TICK_MONTHLY_PRICE_PKR,
            status=Payment.Status.PENDING,
        )
        init_payload = adapter.initiate(
            transaction_id=payment.transaction_id,
            amount=str(payment.amount),
            payer_phone=phone or user.phone,
            description=f"ArenaSlot Blue Tick (30 Days) - {target_label}",
        )
        payment.provider_response = init_payload
        payment.save(update_fields=["provider_response", "updated_at"])
        return payment, init_payload
