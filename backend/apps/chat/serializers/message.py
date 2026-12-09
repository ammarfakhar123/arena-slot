from rest_framework import serializers
from apps.accounts.serializers import resolve_user_avatar
from ..models import ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)
    sender_avatar = serializers.SerializerMethodField()
    sender_badge = serializers.SerializerMethodField()

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "thread",
            "sender",
            "sender_name",
            "sender_role",
            "sender_avatar",
            "sender_badge",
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
            "sender_avatar",
            "sender_badge",
            "coupon_code",
            "created_at",
        ]

    def get_sender_avatar(self, obj):
        return resolve_user_avatar(obj.sender, self.context.get("request"))

    def get_sender_badge(self, obj):
        return obj.sender.get_effective_badge()
