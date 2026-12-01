from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User

PUBLIC_REGISTER_ROLES = {User.Role.PLAYER, User.Role.GROUND_OWNER}


class UserSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "name",
            "phone",
            "city",
            "preferred_sport",
            "avatar",
            "avatar_url",
            "bio",
            "role",
            "created_at",
        ]
        read_only_fields = ["id", "email", "role", "created_at"]

    def get_avatar_url(self, obj):
        if not obj.avatar:
            return ""
        request = self.context.get("request")
        url = obj.avatar.url
        return request.build_absolute_uri(url) if request else url


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(
        choices=[
            (User.Role.PLAYER, "Player"),
            (User.Role.GROUND_OWNER, "Ground Owner"),
        ],
        default=User.Role.PLAYER,
    )

    class Meta:
        model = User
        fields = ["id", "email", "name", "phone", "city", "preferred_sport", "role", "password"]

    def validate_role(self, value):
        if value not in PUBLIC_REGISTER_ROLES:
            raise serializers.ValidationError("Public registration is not allowed for this role.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        return User.objects.create_user(password=password, **validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account is disabled.")
        attrs["user"] = user
        return attrs
