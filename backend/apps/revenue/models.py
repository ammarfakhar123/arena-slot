from django.conf import settings
from django.db import models
from apps.bookings.models import Booking
from apps.grounds.models import Ground
from apps.payments.models import Payment


class RevenueRecord(models.Model):
    """Per-booking financial breakdown separating gross revenue, platform commission, and owner share."""

    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name="revenue_record")
    payment = models.ForeignKey(Payment, on_delete=models.CASCADE, related_name="revenue_records")
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="revenue_records")
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="revenue_records"
    )
    gross_amount = models.DecimalField(max_digits=10, decimal_places=2)
    platform_commission_rate = models.DecimalField(max_digits=5, decimal_places=4)
    platform_share = models.DecimalField(max_digits=10, decimal_places=2)
    owner_share = models.DecimalField(max_digits=10, decimal_places=2)
    is_seed_data = models.BooleanField(default=False)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "revenue_records"
        ordering = ["-recorded_at"]


class Payout(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        PAID = "paid", "Paid"

    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="payouts")
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="payouts"
    )
    period_label = models.CharField(max_length=40)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    reference_note = models.CharField(max_length=160, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    is_seed_data = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "payouts"
        ordering = ["-created_at"]
