from django.db import transaction
from django.db.models import Avg, Count
from rest_framework import serializers
from apps.accounts.serializers import resolve_user_avatar
from apps.bookings.models import Booking
from apps.bookings.services import BookingService
from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    player_name = serializers.CharField(source="player.name", read_only=True)
    player_avatar = serializers.SerializerMethodField()
    player_badge = serializers.SerializerMethodField()
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id",
            "player",
            "player_name",
            "player_avatar",
            "player_badge",
            "ground",
            "ground_name",
            "booking",
            "booking_reference",
            "rating",
            "comment",
            "is_seed_data",
            "created_at",
        ]
        read_only_fields = ["id", "player", "ground", "is_seed_data", "created_at"]

    def get_player_avatar(self, obj):
        return resolve_user_avatar(obj.player, self.context.get("request"))

    def get_player_badge(self, obj):
        return obj.player.get_effective_badge()


class ReviewCreateSerializer(serializers.Serializer):
    booking_id = serializers.IntegerField()
    rating = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(min_length=5, max_length=1500)

    def validate(self, attrs):
        user = self.context["request"].user
        booking = Booking.objects.select_related("ground", "slot").filter(id=attrs["booking_id"]).first()
        if not booking:
            raise serializers.ValidationError("Booking not found.")
        if booking.player_id != user.id:
            raise serializers.ValidationError("You can only review your own completed bookings.")

        BookingService.sync_completed_bookings(Booking.objects.filter(id=booking.id))
        booking.refresh_from_db()

        if booking.status != Booking.Status.COMPLETED:
            raise serializers.ValidationError(
                "You can submit a review only after the booking is completed."
            )
        if hasattr(booking, "review"):
            raise serializers.ValidationError("A review has already been submitted for this booking.")
        attrs["booking"] = booking
        return attrs

    def create(self, validated_data):
        booking = validated_data["booking"]
        user = self.context["request"].user
        with transaction.atomic():
            review = Review.objects.create(
                player=user,
                ground=booking.ground,
                booking=booking,
                rating=validated_data["rating"],
                comment=validated_data["comment"].strip(),
            )
            stats = Review.objects.filter(ground=booking.ground).aggregate(
                avg=Avg("rating"), count=Count("id")
            )
            booking.ground.average_rating = round(stats["avg"] or 0, 2)
            booking.ground.review_count = stats["count"] or 0
            booking.ground.save(update_fields=["average_rating", "review_count", "updated_at"])
        return review
