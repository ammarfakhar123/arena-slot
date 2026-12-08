from rest_framework import serializers
from ..models import ChatThread


class ChatThreadSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True, default="")
    ground_city = serializers.CharField(source="ground.city", read_only=True, default="")
    player_name = serializers.CharField(source="player.name", read_only=True)
    owner_name = serializers.CharField(source="owner.name", read_only=True)
    last_message = serializers.SerializerMethodField()

    class Meta:
        model = ChatThread
        fields = [
            "id",
            "ground",
            "ground_name",
            "ground_city",
            "player",
            "player_name",
            "owner",
            "owner_name",
            "last_message",
            "updated_at",
        ]

    def get_last_message(self, obj):
        msg = obj.messages.order_by("-created_at").first()
        if not msg:
            return None
        return {
            "message": msg.message,
            "coupon_code": msg.coupon_code,
            "sender_name": msg.sender.name,
            "created_at": msg.created_at,
        }
