from rest_framework import serializers
from apps.accounts.serializers import resolve_user_avatar
from ..models import CommunityGroup, GroupMessage


class GroupMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)
    sender_avatar = serializers.SerializerMethodField()
    sender_badge = serializers.SerializerMethodField()

    class Meta:
        model = GroupMessage
        fields = [
            "id",
            "group",
            "sender",
            "sender_name",
            "sender_role",
            "sender_avatar",
            "sender_badge",
            "text",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "group",
            "sender",
            "sender_name",
            "sender_role",
            "sender_avatar",
            "sender_badge",
            "created_at",
        ]

    def get_sender_avatar(self, obj):
        return resolve_user_avatar(obj.sender, self.context.get("request"))

    def get_sender_badge(self, obj):
        return obj.sender.get_effective_badge()


class CommunityGroupSerializer(serializers.ModelSerializer):
    creator_name = serializers.CharField(source="creator.name", read_only=True)
    members_count = serializers.SerializerMethodField()
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = CommunityGroup
        fields = [
            "id",
            "name",
            "description",
            "sport",
            "creator",
            "creator_name",
            "members_count",
            "is_member",
            "created_at",
        ]
        read_only_fields = ["id", "creator", "creator_name", "created_at"]

    def get_members_count(self, obj):
        return obj.members.count()

    def get_is_member(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.members.filter(id=request.user.id).exists()
