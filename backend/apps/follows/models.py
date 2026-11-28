from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class Follow(models.Model):
    player = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="followed_grounds"
    )
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="followers")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "followers"
        unique_together = ("player", "ground")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.player.name} -> {self.ground.name}"
