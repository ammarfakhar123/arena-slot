from decimal import Decimal, ROUND_HALF_UP
from django.conf import settings
from .models import RevenueRecord


class RevenueService:
    @staticmethod
    def record_booking_revenue(*, booking, payment) -> RevenueRecord:
        existing = RevenueRecord.objects.filter(booking=booking).first()
        if existing:
            return existing
        rate = Decimal(str(settings.ARENASLOT_CONFIG["PLATFORM_COMMISSION_RATE"]))
        gross = Decimal(str(payment.amount))
        platform_share = (gross * rate).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        owner_share = (gross - platform_share).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
        return RevenueRecord.objects.create(
            booking=booking,
            payment=payment,
            ground=booking.ground,
            owner=booking.ground.owner,
            gross_amount=gross,
            platform_commission_rate=rate,
            platform_share=platform_share,
            owner_share=owner_share,
            is_seed_data=booking.is_seed_data,
        )
