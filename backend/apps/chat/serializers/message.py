from rest_framework import serializers
from ..models import ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "thread",
            "sender",
            "sender_name",
            "sender_role",
            "message",
            "coupon_code",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "thread",
            "sender",
            "sender_name",
            "sender_role",
            "coupon_code",
            "created_at",
        ]
