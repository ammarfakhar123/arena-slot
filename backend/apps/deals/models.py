from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class Post(models.Model):
    class PostType(models.TextChoices):
        DEAL = "deal", "Deal"
        UPDATE = "update", "Ground Update"

    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="posts")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="posts"
    )
    post_type = models.CharField(
        max_length=20, choices=PostType.choices, default=PostType.UPDATE
    )
    title = models.CharField(max_length=180)
    content = models.TextField()
    promo_badge = models.CharField(max_length=60, blank=True)
    valid_until = models.DateField(null=True, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)
    is_seed_data = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "posts"
        ordering = ["-created_at"]

    def __str__(self):
        return f"[{self.post_type}] {self.title} ({self.ground.name})"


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


class UserNotification(models.Model):
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications"
    )
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="sent_notifications",
    )
    notif_type = models.CharField(max_length=32, default="feed_post")
    title = models.CharField(max_length=160)
    message = models.CharField(max_length=320)
    link = models.CharField(max_length=255, blank=True, default="/deals")
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "user_notifications"
        ordering = ["-created_at"]
