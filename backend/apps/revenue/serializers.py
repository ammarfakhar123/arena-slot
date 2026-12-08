from rest_framework import serializers
from .models import Payout, RevenueRecord


class RevenueRecordSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)
    transaction_id = serializers.CharField(source="payment.transaction_id", read_only=True)

    class Meta:
        model = RevenueRecord
        fields = [
            "id",
            "booking",
            "booking_reference",
            "transaction_id",
            "ground",
            "ground_name",
            "gross_amount",
            "platform_commission_rate",
            "platform_share",
            "owner_share",
            "is_seed_data",
            "recorded_at",
        ]


class PayoutSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)

    class Meta:
        model = Payout
        fields = [
            "id",
            "ground",
            "ground_name",
            "period_label",
            "amount",
            "status",
            "reference_note",
            "paid_at",
            "is_seed_data",
            "created_at",
        ]
