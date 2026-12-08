from django.conf import settings
from django.db import models


class CommunityGroup(models.Model):
    name = models.CharField(max_length=120)
    description = models.CharField(max_length=300, blank=True)
    sport = models.CharField(max_length=60, blank=True)
    creator = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="created_groups"
    )
    members = models.ManyToManyField(
        settings.AUTH_USER_MODEL, related_name="community_groups", blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "community_groups"
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class GroupMessage(models.Model):
    group = models.ForeignKey(CommunityGroup, on_delete=models.CASCADE, related_name="messages")
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_group_messages"
    )
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "group_messages"
        ordering = ["created_at"]
