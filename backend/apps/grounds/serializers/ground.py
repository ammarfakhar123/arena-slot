from decimal import Decimal
from rest_framework import serializers
from apps.accounts.serializers import resolve_user_avatar
from ..models import Ground, GroundImage, GroundSport, Sport


class GroundImageSerializer(serializers.ModelSerializer):
    resolved_url = serializers.SerializerMethodField()

    class Meta:
        model = GroundImage
        fields = [
            "id",
            "image",
            "image_url",
            "resolved_url",
            "caption",
            "is_primary",
            "display_order",
            "is_demo_asset",
        ]

    def get_resolved_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class GroundSportSerializer(serializers.ModelSerializer):
    sport_name = serializers.CharField(source="sport.name", read_only=True)
    sport_slug = serializers.CharField(source="sport.slug", read_only=True)
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = GroundSport
        fields = [
            "id",
            "sport",
            "sport_name",
            "sport_slug",
            "base_price",
            "approved_price",
            "effective_price",
            "duration_minutes",
        ]
        read_only_fields = ["approved_price", "effective_price"]


class PublicGroundSerializer(serializers.ModelSerializer):
    ground_sports = GroundSportSerializer(many=True, read_only=True)
    images = GroundImageSerializer(many=True, read_only=True)
    starting_price = serializers.SerializerMethodField()
    owner_id = serializers.IntegerField(source="owner.id", read_only=True)
    owner_name = serializers.CharField(source="owner.name", read_only=True)
    owner_avatar = serializers.SerializerMethodField()
    owner_badge = serializers.SerializerMethodField()
    verified_badge = serializers.SerializerMethodField()
    is_followed = serializers.SerializerMethodField()
    followers_count = serializers.SerializerMethodField()

    class Meta:
        model = Ground
        fields = [
            "id",
            "name",
            "city",
            "area",
            "address",
            "description",
            "venue_type",
            "facilities",
            "approval_status",
            "verification_tier",
            "verified_badge",
            "blue_tick_expires_at",
            "blue_tick_request_status",
            "average_rating",
            "review_count",
            "starting_price",
            "ground_sports",
            "images",
            "owner_id",
            "owner_name",
            "owner_avatar",
            "owner_badge",
            "is_followed",
            "followers_count",
            "is_seed_data",
            "created_at",
        ]

    def get_owner_avatar(self, obj):
        return resolve_user_avatar(obj.owner, self.context.get("request"))

    def get_owner_badge(self, obj):
        return obj.owner.get_effective_badge()

    def get_verified_badge(self, obj):
        return obj.get_effective_badge()

    def get_starting_price(self, obj):
        price = obj.starting_price
        return str(price) if price is not None else None

    def get_is_followed(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.followers.filter(player_id=request.user.id).exists()

    def get_followers_count(self, obj):
        return obj.followers.count()


class GroundSportInputSerializer(serializers.Serializer):
    sport_id = serializers.PrimaryKeyRelatedField(queryset=Sport.objects.all(), source="sport")
    base_price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("100.00"))
    duration_minutes = serializers.IntegerField(min_value=30, max_value=240, default=60)


class OwnerGroundWriteSerializer(serializers.ModelSerializer):
    sports_config = GroundSportInputSerializer(many=True, write_only=True, required=False)
    image_urls = serializers.ListField(
        child=serializers.URLField(), write_only=True, required=False
    )
    ground_sports = GroundSportSerializer(many=True, read_only=True)
    images = GroundImageSerializer(many=True, read_only=True)
    starting_price = serializers.SerializerMethodField()
    verified_badge = serializers.SerializerMethodField()
    followers_count = serializers.SerializerMethodField()

    class Meta:
        model = Ground
        fields = [
            "id",
            "name",
            "city",
            "area",
            "address",
            "description",
            "venue_type",
            "facilities",
            "approval_status",
            "verification_tier",
            "verified_badge",
            "blue_tick_expires_at",
            "blue_tick_request_status",
            "followers_count",
            "rejection_reason",
            "is_active",
            "average_rating",
            "review_count",
            "starting_price",
            "ground_sports",
            "images",
            "sports_config",
            "image_urls",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "approval_status",
            "verification_tier",
            "blue_tick_expires_at",
            "blue_tick_request_status",
            "rejection_reason",
            "average_rating",
            "review_count",
            "created_at",
            "updated_at",
        ]

    def get_starting_price(self, obj):
        price = obj.starting_price
        return str(price) if price is not None else None

    def get_verified_badge(self, obj):
        return obj.get_effective_badge()

    def get_followers_count(self, obj):
        return obj.followers.count()

    def create(self, validated_data):
        sports_config = validated_data.pop("sports_config", [])
        image_urls = validated_data.pop("image_urls", [])
        ground = Ground.objects.create(
            owner=self.context["request"].user,
            approval_status=Ground.ApprovalStatus.PENDING_REVIEW,
            **validated_data,
        )
        for item in sports_config:
            GroundSport.objects.create(ground=ground, **item)
        for idx, url in enumerate(image_urls):
            GroundImage.objects.create(
                ground=ground,
                image_url=url,
                is_primary=(idx == 0),
                display_order=idx,
                is_demo_asset=True,
            )
        return ground

    def update(self, instance, validated_data):
        sports_config = validated_data.pop("sports_config", None)
        image_urls = validated_data.pop("image_urls", None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        if sports_config is not None:
            keep_sport_ids = []
            for item in sports_config:
                gs, _ = GroundSport.objects.update_or_create(
                    ground=instance,
                    sport=item["sport"],
                    defaults={
                        "base_price": item["base_price"],
                        "duration_minutes": item["duration_minutes"],
                    },
                )
                keep_sport_ids.append(gs.sport_id)
            instance.ground_sports.exclude(sport_id__in=keep_sport_ids).delete()

        if image_urls is not None:
            for idx, url in enumerate(image_urls):
                if not instance.images.filter(image_url=url).exists():
                    GroundImage.objects.create(
                        ground=instance,
                        image_url=url,
                        is_primary=(idx == 0 and not instance.images.exists()),
                        display_order=instance.images.count() + idx,
                        is_demo_asset=True,
                    )
        return instance


class HostGroundUpdateSerializer(serializers.ModelSerializer):
    """Permitted ground fields a Host can update (never ownership, approval, or pricing)."""

    ground_sports = GroundSportSerializer(many=True, read_only=True)
    images = GroundImageSerializer(many=True, read_only=True)
    owner_name = serializers.CharField(source="owner.name", read_only=True)

    class Meta:
        model = Ground
        fields = [
            "id",
            "name",
            "city",
            "area",
            "address",
            "description",
            "venue_type",
            "facilities",
            "approval_status",
            "is_active",
            "average_rating",
            "review_count",
            "owner_name",
            "ground_sports",
            "images",
        ]
        read_only_fields = [
            "id",
            "name",
            "city",
            "area",
            "address",
            "venue_type",
            "approval_status",
            "is_active",
            "average_rating",
            "review_count",
            "owner_name",
        ]
