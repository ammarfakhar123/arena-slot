from rest_framework import serializers
from apps.accounts.serializers import resolve_user_avatar
from ..models import ChatThread


class ChatThreadSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True, default="")
    ground_city = serializers.CharField(source="ground.city", read_only=True, default="")
    player_name = serializers.CharField(source="player.name", read_only=True)
    player_avatar = serializers.SerializerMethodField()
    player_badge = serializers.SerializerMethodField()
    owner_name = serializers.CharField(source="owner.name", read_only=True)
    owner_avatar = serializers.SerializerMethodField()
    owner_badge = serializers.SerializerMethodField()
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
            "player_avatar",
            "player_badge",
            "owner",
            "owner_name",
            "owner_avatar",
            "owner_badge",
            "last_message",
            "updated_at",
        ]

    def get_player_avatar(self, obj):
        return resolve_user_avatar(obj.player, self.context.get("request"))

    def get_player_badge(self, obj):
        return obj.player.get_effective_badge()

    def get_owner_avatar(self, obj):
        return resolve_user_avatar(obj.owner, self.context.get("request"))

    def get_owner_badge(self, obj):
        return obj.owner.get_effective_badge()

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
