from django.db import models
from apps.grounds.models import Ground, Sport


class TimeSlot(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        RESERVED = "reserved", "Reserved"
        BOOKED = "booked", "Booked"
        BLOCKED = "blocked", "Blocked"

    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="time_slots")
    sport = models.ForeignKey(
        Sport, on_delete=models.SET_NULL, null=True, blank=True, related_name="time_slots"
    )
    slot_date = models.DateField(db_index=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.AVAILABLE, db_index=True
    )
    price_override = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Admin-approved override price for this slot.",
    )
    notes = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "time_slots"
        ordering = ["slot_date", "start_time"]
        indexes = [
            models.Index(fields=["ground", "slot_date", "status"]),
        ]

    def __str__(self):
        return f"{self.ground.name} | {self.slot_date} {self.start_time}-{self.end_time} ({self.status})"
