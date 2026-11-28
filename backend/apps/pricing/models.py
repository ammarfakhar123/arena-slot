from django.conf import settings
from django.db import models
from apps.grounds.models import Ground, Sport


class PriceSuggestion(models.Model):
    """
    AI-suggested prices & Admin decisions (SRS 3.1.12, Table 5.4).
    Final pricing decisions remain strictly under Admin control.
    """

    class AdminDecision(models.TextChoices):
        PENDING = "pending", "Pending Admin Review"
        ACCEPTED = "accepted", "Accepted"
        EDITED = "edited", "Edited by Admin"
        REJECTED = "rejected", "Rejected"

    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="price_suggestions")
    sport = models.ForeignKey(Sport, on_delete=models.CASCADE, related_name="price_suggestions")
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    suggested_price = models.DecimalField(max_digits=10, decimal_places=2)
    final_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    reason = models.TextField()
    admin_decision = models.CharField(
        max_length=20, choices=AdminDecision.choices, default=AdminDecision.PENDING, db_index=True
    )
    decided_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="pricing_decisions",
    )
    decided_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "price_suggestions"
        ordering = ["-created_at"]
