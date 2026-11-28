from rest_framework import serializers
from apps.grounds.models import Ground
from .models import SupportRequest


class SupportRequestSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)

    class Meta:
        model = SupportRequest
        fields = [
            "id",
            "ground",
            "ground_name",
            "subject",
            "category",
            "description",
            "status",
            "admin_reply",
            "resolved_at",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "status", "admin_reply", "resolved_at", "created_at", "updated_at"]

    def validate_ground(self, ground):
        if ground and ground.owner_id != self.context["request"].user.id:
            raise serializers.ValidationError("You can only reference grounds you own.")
        return ground
