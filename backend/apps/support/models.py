from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class SupportRequest(models.Model):
    class Status(models.TextChoices):
        OPEN = "open", "Open"
        IN_PROGRESS = "in_progress", "In Progress"
        RESOLVED = "resolved", "Resolved"
        CLOSED = "closed", "Closed"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="support_requests"
    )
    ground = models.ForeignKey(
        Ground, on_delete=models.SET_NULL, null=True, blank=True, related_name="support_requests"
    )
    subject = models.CharField(max_length=200)
    category = models.CharField(max_length=80, default="General")
    description = models.TextField()
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.OPEN, db_index=True
    )
    admin_reply = models.TextField(blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "support_requests"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} ({self.status})"
