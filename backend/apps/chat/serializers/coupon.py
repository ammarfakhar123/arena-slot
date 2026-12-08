from rest_framework import serializers
from ..models import DiscountCoupon


class DiscountCouponSerializer(serializers.ModelSerializer):
    class Meta:
        model = DiscountCoupon
        fields = [
            "id",
            "code",
            "ground",
            "discount_type",
            "discount_value",
            "is_active",
            "is_used",
            "created_at",
        ]


class IssueCouponSerializer(serializers.Serializer):
    discount_type = serializers.ChoiceField(choices=DiscountCoupon.DiscountType.choices)
    discount_value = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=1)
    note = serializers.CharField(max_length=300, required=False, allow_blank=True, default="")

    def validate(self, attrs):
        if attrs["discount_type"] == DiscountCoupon.DiscountType.PERCENT and attrs["discount_value"] > 90:
            raise serializers.ValidationError("Percentage discount cannot exceed 90%.")
        return attrs
