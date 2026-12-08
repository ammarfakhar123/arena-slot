import uuid
from django.conf import settings
from django.db import models
from apps.grounds.models import Ground


def generate_coupon_code():
    return f"AS-{uuid.uuid4().hex[:6].upper()}"


class DiscountCoupon(models.Model):
    class DiscountType(models.TextChoices):
        PERCENT = "percent", "Percentage"
        FIXED_PKR = "fixed_pkr", "Fixed PKR"

    code = models.CharField(max_length=32, unique=True, default=generate_coupon_code, db_index=True)
    ground = models.ForeignKey(Ground, on_delete=models.CASCADE, related_name="coupons")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="issued_coupons"
    )
    player = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="received_coupons",
    )
    discount_type = models.CharField(
        max_length=16, choices=DiscountType.choices, default=DiscountType.PERCENT
    )
    discount_value = models.DecimalField(max_digits=10, decimal_places=2)
    is_active = models.BooleanField(default=True)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "discount_coupons"
        ordering = ["-created_at"]
