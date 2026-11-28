from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


class Recommendation(models.Model):
    player = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="recommendations"
    )
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="recommended_to")
    score = models.DecimalField(max_digits=6, decimal_places=3, default=0)
    reason = models.CharField(max_length=255)
    mode = models.CharField(max_length=40, default="fallback")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "recommendations"
        ordering = ["-score", "-created_at"]
