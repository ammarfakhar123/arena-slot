from rest_framework import serializers
from apps.accounts.serializers import resolve_user_avatar
from ..models import FeedComment, FeedPost, FeedStory


class FeedCommentSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)
    author_role = serializers.CharField(source="author.role", read_only=True)
    author_avatar = serializers.SerializerMethodField()
    author_badge = serializers.SerializerMethodField()

    class Meta:
        model = FeedComment
        fields = [
            "id",
            "author",
            "author_name",
            "author_role",
            "author_avatar",
            "author_badge",
            "text",
            "created_at",
        ]

    def get_author_avatar(self, obj):
        return resolve_user_avatar(obj.author, self.context.get("request"))

    def get_author_badge(self, obj):
        return obj.author.get_effective_badge()


class FeedPostSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)
    author_role = serializers.CharField(source="author.role", read_only=True)
    author_is_official = serializers.BooleanField(source="author.is_official", read_only=True)
    author_avatar = serializers.SerializerMethodField()
    author_badge = serializers.SerializerMethodField()
    author_is_followed = serializers.SerializerMethodField()
    author_is_mandatory_follow = serializers.SerializerMethodField()
    ground_name = serializers.CharField(source="ground.name", read_only=True, default="")
    ground_city = serializers.CharField(source="ground.city", read_only=True, default="")
    ground_badge = serializers.SerializerMethodField()
    media_file_url = serializers.SerializerMethodField()
    reaction_counts = serializers.SerializerMethodField()
    total_reactions = serializers.SerializerMethodField()
    user_reaction = serializers.SerializerMethodField()
    poll_results = serializers.SerializerMethodField()
    user_vote_index = serializers.SerializerMethodField()
    comments = FeedCommentSerializer(many=True, read_only=True)
    comments_count = serializers.SerializerMethodField()
    shares_count = serializers.SerializerMethodField()
    shared_post = serializers.SerializerMethodField()

    class Meta:
        model = FeedPost
        fields = [
            "id",
            "author",
            "author_name",
            "author_role",
            "author_is_official",
            "author_avatar",
            "author_badge",
            "author_is_followed",
            "author_is_mandatory_follow",
            "ground",
            "ground_name",
            "ground_city",
            "ground_badge",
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
            "comments",
            "comments_count",
            "shares_count",
            "reposted_from",
            "shared_post",
            "created_at",
        ]
        read_only_fields = ["id", "author", "reposted_from", "created_at"]

    def get_author_avatar(self, obj):
        return resolve_user_avatar(obj.author, self.context.get("request"))

    def get_author_badge(self, obj):
        return obj.author.get_effective_badge()

    def get_author_is_followed(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        if obj.author.is_official:
            return True
        return any(f.follower_id == request.user.id for f in obj.author.user_followers.all())

    def get_author_is_mandatory_follow(self, obj):
        if obj.author.is_official:
            return True
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return any(f.follower_id == request.user.id and f.is_mandatory for f in obj.author.user_followers.all())

    def get_ground_badge(self, obj):
        return obj.ground.get_effective_badge() if obj.ground else "none"

    def get_media_file_url(self, obj):
        if not obj.media_file:
            return ""
        request = self.context.get("request")
        url = obj.media_file.url
        return request.build_absolute_uri(url) if request else url

    def get_reaction_counts(self, obj):
        counts = {}
        for r in obj.reactions.all():
            counts[r.reaction_type] = counts.get(r.reaction_type, 0) + 1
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

    def get_comments_count(self, obj):
        return obj.comments.count()

    def get_shares_count(self, obj):
        return obj.reposts.count()

    def get_shared_post(self, obj):
        orig = obj.reposted_from
        if not orig:
            return None
        request = self.context.get("request")
        media = orig.media_file.url if orig.media_file else orig.media_url
        if media and orig.media_file and request:
            media = request.build_absolute_uri(media)
        return {
            "id": orig.id,
            "author": orig.author_id,
            "author_name": orig.author.name,
            "author_role": orig.author.role,
            "author_avatar": resolve_user_avatar(orig.author, request),
            "author_badge": orig.author.get_effective_badge(),
            "ground_name": orig.ground.name if orig.ground else "",
            "post_format": orig.post_format,
            "caption": orig.caption,
            "media_url": media,
            "poll_question": orig.poll_question,
            "created_at": orig.created_at,
        }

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


class FeedStorySerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.name", read_only=True)
    author_avatar = serializers.SerializerMethodField()
    author_badge = serializers.SerializerMethodField()
    media_file_url = serializers.SerializerMethodField()
    views_count = serializers.SerializerMethodField()
    likes_count = serializers.SerializerMethodField()
    user_liked = serializers.SerializerMethodField()
    viewers = serializers.SerializerMethodField()

    class Meta:
        model = FeedStory
        fields = [
            "id",
            "author",
            "author_name",
            "author_avatar",
            "author_badge",
            "caption",
            "media_url",
            "media_file",
            "media_file_url",
            "bg_color",
            "views_count",
            "likes_count",
            "user_liked",
            "viewers",
            "expires_at",
            "created_at",
        ]
        read_only_fields = ["id", "author", "expires_at", "created_at"]

    def get_views_count(self, obj):
        return obj.views.count()

    def get_likes_count(self, obj):
        return obj.reactions.count()

    def get_user_liked(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.reactions.filter(user_id=request.user.id).exists()

    def get_viewers(self, obj):
        request = self.context.get("request")
        if not request or request.user.id != obj.author_id:
            return []
        return [v.user.name for v in obj.views.select_related("user").order_by("-viewed_at")[:25]]

    def get_author_avatar(self, obj):
        return resolve_user_avatar(obj.author, self.context.get("request"))

    def get_author_badge(self, obj):
        return obj.author.get_effective_badge()

    def get_media_file_url(self, obj):
        if not obj.media_file:
            return ""
        request = self.context.get("request")
        url = obj.media_file.url
        return request.build_absolute_uri(url) if request else url
