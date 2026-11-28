import uuid
from django.conf import settings
from django.db import models
from apps.grounds.models import Ground, Sport
from apps.slots.models import TimeSlot


def generate_booking_reference():
    return f"AS-{uuid.uuid4().hex[:8].upper()}"


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        AWAITING_PAYMENT = "awaiting_payment", "Awaiting Payment"
        CONFIRMED = "confirmed", "Confirmed"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"
        EXPIRED = "expired", "Expired"

    booking_reference = models.CharField(
        max_length=24, unique=True, default=generate_booking_reference, db_index=True
    )
    player = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings"
    )
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="bookings")
    sport = models.ForeignKey(Sport, on_delete=models.PROTECT, related_name="bookings")
    slot = models.ForeignKey(TimeSlot, on_delete=models.PROTECT, related_name="bookings")
    extra_slots = models.ManyToManyField(TimeSlot, blank=True, related_name="extra_bookings")
    duration_hours = models.PositiveSmallIntegerField(default=1)
    status = models.CharField(
        max_length=24, choices=Status.choices, default=Status.PENDING, db_index=True
    )
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    discount_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    applied_coupon_code = models.CharField(max_length=32, blank=True)
    cancellation_reason = models.TextField(blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_seed_data = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "bookings"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["player", "status"]),
            models.Index(fields=["ground", "status"]),
            models.Index(fields=["slot", "status"]),
        ]

    def all_slots(self):
        extras = list(self.extra_slots.all().order_by("start_time"))
        seen = {self.slot_id}
        ordered = [self.slot]
        for s in extras:
            if s.id not in seen:
                ordered.append(s)
                seen.add(s.id)
        return sorted(ordered, key=lambda s: s.start_time)

    def __str__(self):
        return f"{self.booking_reference} | {self.ground.name} ({self.status})"
