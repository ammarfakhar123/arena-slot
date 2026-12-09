import uuid
from django.conf import settings
from django.db import models


def generate_transaction_id():
    return f"EP-{uuid.uuid4().hex[:12].upper()}"


class Payment(models.Model):
    class PaymentType(models.TextChoices):
        BOOKING = "booking", "Booking"
        SUBSCRIPTION = "subscription", "Subscription"
        VERIFICATION = "verification", "Blue Tick Verification"

    class Status(models.TextChoices):
        INITIATED = "initiated", "Initiated"
        PENDING = "pending", "Pending"
        SUCCESSFUL = "successful", "Successful"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    booking = models.ForeignKey(
        "bookings.Booking",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="payments",
    )
    subscription = models.ForeignKey(
        "subscriptions.Subscription",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="payments",
    )
    verified_ground = models.ForeignKey(
        "grounds.Ground",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="verification_payments",
    )
    verified_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="verification_payments",
    )
    payer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="payments"
    )
    payment_type = models.CharField(max_length=20, choices=PaymentType.choices)
    provider = models.CharField(max_length=40, default="easypaisa_sandbox")
    transaction_id = models.CharField(
        max_length=64, unique=True, default=generate_transaction_id, db_index=True
    )
    idempotency_key = models.CharField(max_length=100, unique=True, db_index=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.INITIATED, db_index=True
    )
    provider_response = models.JSONField(default=dict, blank=True)
    verified_at = models.DateTimeField(null=True, blank=True)
    is_seed_data = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "payments"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.transaction_id} | PKR {self.amount} ({self.status})"
