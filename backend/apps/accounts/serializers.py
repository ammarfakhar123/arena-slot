from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import SuspensionAppeal, User

PUBLIC_REGISTER_ROLES = {User.Role.PLAYER, User.Role.GROUND_OWNER}


def resolve_user_avatar(user, request=None):
    """Return uploaded avatar URI or seeded static avatar URL."""
    if getattr(user, "avatar", None):
        url = user.avatar.url
        return request.build_absolute_uri(url) if request else url
    return getattr(user, "avatar_url_static", "") or ""


def resolve_user_cover(user, request=None):
    """Return uploaded cover photo URI or seeded static cover URL."""
    if getattr(user, "cover_photo", None):
        url = user.cover_photo.url
        return request.build_absolute_uri(url) if request else url
    return getattr(user, "cover_url_static", "") or ""


class UserSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()
    cover_url = serializers.SerializerMethodField()
    verified_badge = serializers.SerializerMethodField()
    followers_count = serializers.SerializerMethodField()
    following_count = serializers.SerializerMethodField()
    latest_appeal = serializers.SerializerMethodField()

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
            "cover_photo",
            "cover_url",
            "bio",
            "role",
            "is_official",
            "verification_tier",
            "verified_badge",
            "blue_tick_expires_at",
            "blue_tick_request_status",
            "followers_count",
            "following_count",
            "is_suspended",
            "suspended_reason",
            "suspended_at",
            "booking_limit",
            "can_post",
            "can_chat",
            "latest_appeal",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "email",
            "role",
            "is_official",
            "verification_tier",
            "blue_tick_expires_at",
            "blue_tick_request_status",
            "is_suspended",
            "suspended_reason",
            "suspended_at",
            "booking_limit",
            "can_post",
            "can_chat",
            "created_at",
        ]

    def get_avatar_url(self, obj):
        return resolve_user_avatar(obj, self.context.get("request"))

    def get_cover_url(self, obj):
        return resolve_user_cover(obj, self.context.get("request"))

    def get_verified_badge(self, obj):
        return obj.get_effective_badge()

    def get_followers_count(self, obj):
        return obj.user_followers.count()

    def get_following_count(self, obj):
        return obj.user_following.count()

    def get_latest_appeal(self, obj):
        appeal = obj.suspension_appeals.order_by("-created_at").first()
        if not appeal:
            return None
        return {
            "id": appeal.id,
            "reason": appeal.reason,
            "status": appeal.status,
            "admin_note": appeal.admin_note,
            "created_at": appeal.created_at,
        }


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
        from apps.follows.models import UserFollow

        password = validated_data.pop("password")
        role = validated_data.get("role", User.Role.PLAYER)
        # Newly registered Ground Owners start with a grey verified badge once active
        extra = {"verification_tier": User.VerificationTier.GREY} if role == User.Role.GROUND_OWNER else {}
        user = User.objects.create_user(password=password, **extra, **validated_data)

        # Mandatory default follow: every new account follows the official ArenaSlot profile
        official_account = User.objects.filter(is_official=True).first()
        if official_account and official_account.id != user.id:
            UserFollow.objects.get_or_create(
                follower=user,
                following=official_account,
                defaults={"is_mandatory": True},
            )
        return user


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
