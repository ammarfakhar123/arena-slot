from django.conf import settings
from rest_framework import serializers
from .models import Booking


class BookingCreateSerializer(serializers.Serializer):
    slot_id = serializers.IntegerField(required=False)
    slot_ids = serializers.ListField(
        child=serializers.IntegerField(),
        min_length=1,
        max_length=3,
        required=False,
    )
    sport_id = serializers.IntegerField(required=False, allow_null=True)

    def validate(self, attrs):
        slot_ids = attrs.get("slot_ids")
        slot_id = attrs.get("slot_id")
        if not slot_ids and not slot_id:
            raise serializers.ValidationError("Select at least 1 time slot (maximum 3 hours).")
        if not slot_ids:
            attrs["slot_ids"] = [slot_id]
        else:
            unique_ids = list(dict.fromkeys(slot_ids))
            if len(unique_ids) > 3:
                raise serializers.ValidationError("You can book at most 3 hours per booking.")
            attrs["slot_ids"] = unique_ids
        return attrs


class BookingCancelSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=400, required=False, allow_blank=True, default="")


class BookingSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    ground_city = serializers.CharField(source="ground.city", read_only=True)
    ground_area = serializers.CharField(source="ground.area", read_only=True)
    ground_address = serializers.CharField(source="ground.address", read_only=True)
    sport_name = serializers.CharField(source="sport.name", read_only=True)
    slot_date = serializers.DateField(source="slot.slot_date", read_only=True)
    start_time = serializers.SerializerMethodField()
    end_time = serializers.SerializerMethodField()
    player_name = serializers.CharField(source="player.name", read_only=True)
    player_phone = serializers.CharField(source="player.phone", read_only=True)
    player_email = serializers.EmailField(source="player.email", read_only=True)
    latest_payment = serializers.SerializerMethodField()
    can_review = serializers.SerializerMethodField()
    cancellation_policy_hours = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "id",
            "booking_reference",
            "player",
            "player_name",
            "player_phone",
            "player_email",
            "ground",
            "ground_name",
            "ground_city",
            "ground_area",
            "ground_address",
            "sport",
            "sport_name",
            "slot",
            "slot_date",
            "start_time",
            "end_time",
            "duration_hours",
            "status",
            "total_amount",
            "discount_amount",
            "applied_coupon_code",
            "cancellation_reason",
            "cancelled_at",
            "expires_at",
            "latest_payment",
            "can_review",
            "cancellation_policy_hours",
            "created_at",
        ]

    def get_start_time(self, obj):
        slots = obj.all_slots()
        return slots[0].start_time if slots else obj.slot.start_time

    def get_end_time(self, obj):
        slots = obj.all_slots()
        return slots[-1].end_time if slots else obj.slot.end_time

    def get_latest_payment(self, obj):
        payment = obj.payments.order_by("-created_at").first()
        if not payment:
            return None
        return {
            "id": payment.id,
            "transaction_id": payment.transaction_id,
            "status": payment.status,
            "provider": payment.provider,
            "amount": str(payment.amount),
            "verified_at": payment.verified_at,
        }

    def get_can_review(self, obj):
        if obj.status != Booking.Status.COMPLETED:
            return False
        return not hasattr(obj, "review")

    def get_cancellation_policy_hours(self, obj):
        return settings.ARENASLOT_CONFIG["CANCELLATION_HOURS_BEFORE_SLOT"]
