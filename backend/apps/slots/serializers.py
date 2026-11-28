from rest_framework import serializers
from apps.grounds.models import Sport
from .models import TimeSlot
from .services import SlotService


class TimeSlotSerializer(serializers.ModelSerializer):
    sport_name = serializers.CharField(source="sport.name", read_only=True)
    effective_price = serializers.SerializerMethodField()
    is_past = serializers.SerializerMethodField()
    ground_name = serializers.CharField(source="ground.name", read_only=True)

    class Meta:
        model = TimeSlot
        fields = [
            "id",
            "ground",
            "ground_name",
            "sport",
            "sport_name",
            "slot_date",
            "start_time",
            "end_time",
            "status",
            "price_override",
            "effective_price",
            "is_past",
            "notes",
            "created_at",
        ]
        read_only_fields = ["id", "price_override", "effective_price", "is_past", "created_at"]

    def get_effective_price(self, obj):
        sport_id = self.context.get("sport_id") or obj.sport_id
        return str(SlotService.get_effective_price(obj, sport_id=sport_id))

    def get_is_past(self, obj):
        return SlotService.is_slot_in_past(obj)


class SlotManageSerializer(serializers.Serializer):
    ground = serializers.IntegerField()
    sport = serializers.PrimaryKeyRelatedField(
        queryset=Sport.objects.all(), required=False, allow_null=True
    )
    slot_date = serializers.DateField()
    start_time = serializers.TimeField()
    end_time = serializers.TimeField()
    status = serializers.ChoiceField(
        choices=[TimeSlot.Status.AVAILABLE, TimeSlot.Status.BLOCKED],
        default=TimeSlot.Status.AVAILABLE,
    )
    notes = serializers.CharField(max_length=200, required=False, allow_blank=True, default="")


class BulkSlotGenerateSerializer(serializers.Serializer):
    ground = serializers.IntegerField()
    sport = serializers.PrimaryKeyRelatedField(
        queryset=Sport.objects.all(), required=False, allow_null=True
    )
    start_date = serializers.DateField()
    end_date = serializers.DateField()
    open_hour = serializers.IntegerField(min_value=0, max_value=23)
    close_hour = serializers.IntegerField(min_value=1, max_value=24)
    duration_minutes = serializers.ChoiceField(choices=[60, 90, 120], default=60)
