from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class FeedPost(models.Model):
    class PostFormat(models.TextChoices):
        TEXT = "text", "Text Post"
        PHOTO = "photo", "Photo Post"
        REEL = "reel", "Reel / Video"
        POLL = "poll", "Poll"

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feed_posts"
    )
    ground = models.ForeignKey(
        Ground, on_delete=models.SET_NULL, null=True, blank=True, related_name="feed_posts"
    )
    post_format = models.CharField(
        max_length=16, choices=PostFormat.choices, default=PostFormat.TEXT
    )
    caption = models.TextField(blank=True)
    media_url = models.URLField(max_length=500, blank=True)
    media_file = models.FileField(upload_to="feed_media/", null=True, blank=True)
    poll_question = models.CharField(max_length=240, blank=True)
    poll_options = models.JSONField(default=list, blank=True)
    reposted_from = models.ForeignKey(
        "self", on_delete=models.SET_NULL, null=True, blank=True, related_name="reposts"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "feed_posts"
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.post_format}] by {self.author.name}"


class FeedReaction(models.Model):
    class ReactionType(models.TextChoices):
        LIKE = "like", "Like"
        LOVE = "love", "Love"
        HAHA = "haha", "Haha"
        WOW = "wow", "Wow"
        SAD = "sad", "Sad"
        FIRE = "fire", "Fire"
        CLAP = "clap", "Clap"

    post = models.ForeignKey(FeedPost, on_delete=models.CASCADE, related_name="reactions")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feed_reactions"
    )
    # Stores either preset keys ('like', 'love', 'haha', 'wow', 'sad', 'fire') or custom WhatsApp-picker emojis
    reaction_type = models.CharField(max_length=32, default=ReactionType.LIKE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_reactions"
        unique_together = ("post", "user")


class FeedPollVote(models.Model):
    post = models.ForeignKey(FeedPost, on_delete=models.CASCADE, related_name="poll_votes")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feed_poll_votes"
    )
    option_index = models.PositiveSmallIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_poll_votes"
        unique_together = ("post", "user")


class FeedComment(models.Model):
    post = models.ForeignKey(FeedPost, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feed_comments"
    )
    text = models.CharField(max_length=500)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_comments"
        ordering = ["created_at"]


class FeedStory(models.Model):
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feed_stories"
    )
    caption = models.CharField(max_length=220, blank=True)
    media_url = models.URLField(max_length=500, blank=True)
    media_file = models.FileField(upload_to="story_media/", null=True, blank=True)
    bg_color = models.CharField(max_length=32, blank=True, default="#010120")
    expires_at = models.DateTimeField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_stories"
        ordering = ["-created_at"]


class FeedStoryView(models.Model):
    story = models.ForeignKey(FeedStory, on_delete=models.CASCADE, related_name="views")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="story_views"
    )
    viewed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_story_views"
        unique_together = ("story", "user")


class FeedStoryReaction(models.Model):
    story = models.ForeignKey(FeedStory, on_delete=models.CASCADE, related_name="reactions")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="story_reactions"
    )
    reaction_type = models.CharField(max_length=16, default="love")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_story_reactions"
        unique_together = ("story", "user")
