from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)
    is_sandbox = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            "id",
            "booking",
            "booking_reference",
            "subscription",
            "payment_type",
            "provider",
            "is_sandbox",
            "transaction_id",
            "amount",
            "status",
            "provider_response",
            "verified_at",
            "created_at",
        ]

    def get_is_sandbox(self, obj):
        return obj.provider == "easypaisa_sandbox"


class PaymentInitiateSerializer(serializers.Serializer):
    booking_id = serializers.IntegerField()
    idempotency_key = serializers.CharField(max_length=100)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True, default="")


class PaymentVerifySerializer(serializers.Serializer):
    transaction_id = serializers.CharField(max_length=64)
    verification_token = serializers.CharField(max_length=256, required=False, allow_blank=True, default="")
    simulated_outcome = serializers.ChoiceField(
        choices=["successful", "failed"], default="successful"
    )
