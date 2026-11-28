from rest_framework import serializers
from .models import Subscription


class SubscriptionSerializer(serializers.ModelSerializer):
    latest_payment = serializers.SerializerMethodField()

    class Meta:
        model = Subscription
        fields = [
            "id",
            "user",
            "plan_name",
            "plan_amount",
            "status",
            "starts_at",
            "ends_at",
            "latest_payment",
            "is_seed_data",
            "created_at",
        ]

    def get_latest_payment(self, obj):
        p = obj.payments.order_by("-created_at").first()
        if not p:
            return None
        return {
            "id": p.id,
            "transaction_id": p.transaction_id,
            "status": p.status,
            "provider": p.provider,
            "amount": str(p.amount),
            "verified_at": p.verified_at,
        }


class SubscriptionSelectSerializer(serializers.Serializer):
    plan_amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    idempotency_key = serializers.CharField(max_length=100)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")
