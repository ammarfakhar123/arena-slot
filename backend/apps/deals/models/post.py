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
