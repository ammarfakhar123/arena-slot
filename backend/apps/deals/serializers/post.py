from rest_framework import serializers
from ..models import Post


class PostSerializer(serializers.ModelSerializer):
    ground_name = serializers.CharField(source="ground.name", read_only=True)
    ground_city = serializers.CharField(source="ground.city", read_only=True)
    ground_area = serializers.CharField(source="ground.area", read_only=True)
    author_name = serializers.CharField(source="author.name", read_only=True)

    class Meta:
        model = Post
        fields = [
            "id",
            "ground",
            "ground_name",
            "ground_city",
            "ground_area",
            "author",
            "author_name",
            "post_type",
            "title",
            "content",
            "promo_badge",
            "valid_until",
            "is_published",
            "is_seed_data",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "author", "is_seed_data", "created_at", "updated_at"]
