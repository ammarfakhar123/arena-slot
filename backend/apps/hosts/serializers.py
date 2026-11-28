from django.contrib.auth import get_user_model
from rest_framework import serializers
from apps.grounds.models import Ground
from .models import HostAssignment

User = get_user_model()


class EligibleHostSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "name", "email", "phone", "city"]


class HostAssignmentSerializer(serializers.ModelSerializer):
    host_name = serializers.CharField(source="host.name", read_only=True)
    host_email = serializers.EmailField(source="host.email", read_only=True)
    host_phone = serializers.CharField(source="host.phone", read_only=True)
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    ground_city = serializers.CharField(source="ground.city", read_only=True)
    ground_area = serializers.CharField(source="ground.area", read_only=True)

    class Meta:
        model = HostAssignment
        fields = [
            "id",
            "host",
            "host_name",
            "host_email",
            "host_phone",
            "ground",
            "ground_name",
            "ground_city",
            "ground_area",
            "assigned_by",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "assigned_by", "created_at"]


class HostAssignmentCreateSerializer(serializers.Serializer):
    host_id = serializers.IntegerField()
    ground_id = serializers.IntegerField()

    def validate(self, attrs):
        owner = self.context["request"].user
        host = User.objects.filter(id=attrs["host_id"], role=User.Role.HOST, is_active=True).first()
        if not host:
            raise serializers.ValidationError("Selected user is not an active Host account.")
        ground = Ground.objects.filter(id=attrs["ground_id"], owner=owner).first()
        if not ground:
            raise serializers.ValidationError("You can only assign hosts to your own grounds.")
        attrs["host"] = host
        attrs["ground"] = ground
        return attrs
