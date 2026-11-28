from rest_framework import serializers
from ..models import UserNotification


class UserNotificationSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.name", read_only=True, default="")

    class Meta:
        model = UserNotification
        fields = [
            "id",
            "actor",
            "actor_name",
            "notif_type",
            "title",
            "message",
            "link",
            "is_read",
            "created_at",
        ]
