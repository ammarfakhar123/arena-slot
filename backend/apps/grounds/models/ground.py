from django.conf import settings
from django.db import models
from django.utils import timezone
from .sport import Sport


class Ground(models.Model):
    class ApprovalStatus(models.TextChoices):
        SUBMITTED = "submitted", "Submitted"
        PENDING_REVIEW = "pending_review", "Pending Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        SUSPENDED = "suspended", "Suspended"

    class VenueType(models.TextChoices):
        OUTDOOR = "outdoor", "Outdoor"
        INDOOR = "indoor", "Indoor"
        HYBRID = "hybrid", "Indoor & Outdoor"

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="owned_grounds",
    )
    name = models.CharField(max_length=180, db_index=True)
    city = models.CharField(max_length=100, db_index=True)
    area = models.CharField(max_length=120, db_index=True)
    address = models.CharField(max_length=255)
    description = models.TextField()
    venue_type = models.CharField(
        max_length=20, choices=VenueType.choices, default=VenueType.OUTDOOR, db_index=True
    )
    facilities = models.JSONField(default=list, blank=True)
    approval_status = models.CharField(
        max_length=20,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING_REVIEW,
        db_index=True,
    )
    rejection_reason = models.TextField(blank=True)
    verification_tier = models.CharField(max_length=24, default="none", db_index=True)
    blue_tick_expires_at = models.DateTimeField(null=True, blank=True)
    blue_tick_request_status = models.CharField(max_length=20, default="none")
    is_active = models.BooleanField(default=True, db_index=True)
    average_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    review_count = models.PositiveIntegerField(default=0)
    is_seed_data = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "grounds"
        ordering = ["-average_rating", "-created_at"]
        indexes = [
            models.Index(fields=["city", "area", "approval_status"]),
            models.Index(fields=["approval_status", "is_active"]),
        ]

    def get_effective_badge(self) -> str:
        """Approved grounds receive a grey verified tick by default; blue tick overrides when active."""
        if self.verification_tier == "blue_permanent":
            return "blue"
        if self.verification_tier == "blue_monthly":
            if self.blue_tick_expires_at and self.blue_tick_expires_at > timezone.now():
                return "blue"
        if self.approval_status == self.ApprovalStatus.APPROVED or self.verification_tier == "grey":
            return "grey"
        return "none"

    def __str__(self):
        return f"{self.name} ({self.area}, {self.city})"

    @property
    def starting_price(self):
        prices = [gs.effective_price for gs in self.ground_sports.all()]
        return min(prices) if prices else None


class GroundSport(models.Model):
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="ground_sports")
    sport = models.ForeignKey(Sport, on_delete=models.CASCADE, related_name="ground_sports")
    base_price = models.DecimalField(max_digits=10, decimal_places=2)
    approved_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    duration_minutes = models.PositiveIntegerField(default=60)

    class Meta:
        db_table = "ground_sports"
        unique_together = ("ground", "sport")

    @property
    def effective_price(self):
        return self.approved_price if self.approved_price is not None else self.base_price

    def __str__(self):
        return f"{self.ground.name} - {self.sport.name} (PKR {self.effective_price})"


class GroundImage(models.Model):
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="grounds/", null=True, blank=True)
    image_url = models.URLField(max_length=500, blank=True)
    caption = models.CharField(max_length=160, blank=True)
    is_primary = models.BooleanField(default=False)
    display_order = models.PositiveSmallIntegerField(default=0)
    is_demo_asset = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "ground_images"
        ordering = ["-is_primary", "display_order", "id"]
