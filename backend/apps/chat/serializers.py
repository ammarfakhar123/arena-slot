from rest_framework import serializers
from .models import ChatMessage, ChatThread, DiscountCoupon


class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.name", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)

    class Meta:
        model = ChatMessage
        fields = ["id", "thread", "sender", "sender_name", "sender_role", "message", "coupon_code", "created_at"]
        read_only_fields = ["id", "thread", "sender", "sender_name", "sender_role", "coupon_code", "created_at"]


class ChatThreadSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    ground_city = serializers.CharField(source="ground.city", read_only=True)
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
