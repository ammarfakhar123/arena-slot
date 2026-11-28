from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class HostAssignment(models.Model):
    host = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="host_assignments"
    )
    ground = models.ForeignKey(
        Ground, on_delete=models.CASCADE, related_name="host_assignments"
    )
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="created_host_assignments"
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "host_assignments"
        unique_together = ("host", "ground")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.host.name} -> {self.ground.name}"
