from rest_framework import serializers
from .models import FeedPollVote, FeedPost, FeedReaction, Post, UserNotification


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


class FeedPostSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)
    author_role = serializers.CharField(source="author.role", read_only=True)
    ground_name = serializers.CharField(source="ground.name", read_only=True, default="")
    ground_city = serializers.CharField(source="ground.city", read_only=True, default="")
    media_file_url = serializers.SerializerMethodField()
    reaction_counts = serializers.SerializerMethodField()
    total_reactions = serializers.SerializerMethodField()
    user_reaction = serializers.SerializerMethodField()
    poll_results = serializers.SerializerMethodField()
    user_vote_index = serializers.SerializerMethodField()

    class Meta:
        model = FeedPost
        fields = [
            "id",
            "author",
            "author_name",
            "author_role",
            "ground",
            "ground_name",
            "ground_city",
            "post_format",
            "caption",
            "media_url",
            "media_file",
            "media_file_url",
            "poll_question",
            "poll_options",
            "reaction_counts",
            "total_reactions",
            "user_reaction",
            "poll_results",
            "user_vote_index",
            "created_at",
        ]
        read_only_fields = ["id", "author", "created_at"]

    def get_media_file_url(self, obj):
        if not obj.media_file:
            return ""
        request = self.context.get("request")
        url = obj.media_file.url
        return request.build_absolute_uri(url) if request else url

    def get_reaction_counts(self, obj):
        counts = {"like": 0, "fire": 0, "clap": 0, "love": 0}
        for r in obj.reactions.all():
            if r.reaction_type in counts:
                counts[r.reaction_type] += 1
        return counts

    def get_total_reactions(self, obj):
        return obj.reactions.count()

    def get_user_reaction(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return None
        for r in obj.reactions.all():
            if r.user_id == request.user.id:
                return r.reaction_type
        return None

    def get_poll_results(self, obj):
        if obj.post_format != FeedPost.PostFormat.POLL or not obj.poll_options:
            return []
        votes = list(obj.poll_votes.all())
        total = len(votes)
        results = []
        for idx, label in enumerate(obj.poll_options):
            count = sum(1 for v in votes if v.option_index == idx)
            pct = round((count / total) * 100) if total > 0 else 0
            results.append({"index": idx, "label": label, "votes": count, "percent": pct})
        return results

    def get_user_vote_index(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return None
        for v in obj.poll_votes.all():
            if v.user_id == request.user.id:
                return v.option_index
        return None

    def validate(self, attrs):
        post_format = attrs.get("post_format", FeedPost.PostFormat.TEXT)
        caption = (attrs.get("caption") or "").strip()
        media_url = (attrs.get("media_url") or "").strip()
        media_file = attrs.get("media_file")
        poll_question = (attrs.get("poll_question") or "").strip()
        poll_options = attrs.get("poll_options") or []

        if post_format == FeedPost.PostFormat.POLL:
            if not poll_question:
                raise serializers.ValidationError({"poll_question": "Poll question is required."})
            clean_options = [str(opt).strip() for opt in poll_options if str(opt).strip()]
            if len(clean_options) < 2:
                raise serializers.ValidationError({"poll_options": "Provide at least 2 poll options."})
            attrs["poll_options"] = clean_options[:6]
        elif post_format in (FeedPost.PostFormat.PHOTO, FeedPost.PostFormat.REEL):
            if not media_url and not media_file:
                raise serializers.ValidationError({"media_url": "Provide a media file or URL for photos/reels."})
        else:
            if not caption:
                raise serializers.ValidationError({"caption": "Write something to post."})
        return attrs


class UserNotificationSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.name", read_only=True, default="")

    class Meta:
        model = UserNotification
        fields = [
            "id",
            "actor",
            "actor_name",
            "notif_type",
            "title",
            "message",
            "link",
            "is_read",
            "created_at",
        ]
