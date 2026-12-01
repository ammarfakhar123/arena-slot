from rest_framework import serializers
from .models import ChatMessage, ChatThread, CommunityGroup, DiscountCoupon, GroupMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)

    class Meta:
        model = ChatMessage
        fields = ["id", "thread", "sender", "sender_name", "sender_role", "message", "coupon_code", "created_at"]
        read_only_fields = ["id", "thread", "sender", "sender_name", "sender_role", "coupon_code", "created_at"]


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


class DiscountCouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscountCoupon
        fields = ["id", "code", "ground", "discount_type", "discount_value", "is_active", "is_used", "created_at"]


class IssueCouponSerializer(serializers.Serializer):
    discount_type = serializers.ChoiceField(choices=DiscountCoupon.DiscountType.choices)
    discount_value = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=1)
    note = serializers.CharField(max_length=300, required=False, allow_blank=True, default="")

    def validate(self, attrs):
        if attrs["discount_type"] == DiscountCoupon.DiscountType.PERCENT and attrs["discount_value"] > 90:
            raise serializers.ValidationError("Percentage discount cannot exceed 90%.")
        return attrs


class GroupMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)

    class Meta:
        model = GroupMessage
        fields = ["id", "group", "sender", "sender_name", "sender_role", "text", "created_at"]
        read_only_fields = ["id", "group", "sender", "sender_name", "sender_role", "created_at"]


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
