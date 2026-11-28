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
        FIRE = "fire", "Fire"
        CLAP = "clap", "Clap"
        LOVE = "love", "Love"

    post = models.ForeignKey(FeedPost, on_delete=models.CASCADE, related_name="reactions")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="feed_reactions"
    )
    reaction_type = models.CharField(
        max_length=16, choices=ReactionType.choices, default=ReactionType.LIKE
    )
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
