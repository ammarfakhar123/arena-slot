from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class ChatThread(models.Model):
    ground = models.ForeignKey(
        Ground, on_delete=models.CASCADE, related_name="chat_threads", null=True, blank=True
    )
    player = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="player_chat_threads"
    )
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="owner_chat_threads"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "chat_threads"
        unique_together = ("ground", "player")
        ordering = ["-updated_at"]

    def __str__(self):
        ground_label = self.ground.name if self.ground else "Direct"
        return f"{self.player.name} <-> {ground_label}"
