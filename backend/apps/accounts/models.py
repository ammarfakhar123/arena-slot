from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


class UserManager(BaseUserManager):
    """Custom manager for email-based ArenaSlot users."""

    def create_user(self, email, name, password=None, role="player", **extra_fields):
        if not email:
            raise ValueError("An email address is required.")
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, role=role, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email=email, name=name, password=password, role="admin", **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """ArenaSlot user supporting Player, Ground Owner, Host, and Admin roles."""

    class Role(models.TextChoices):
        PLAYER = "player", "Player"
        GROUND_OWNER = "ground_owner", "Ground Owner"
        HOST = "host", "Host"
        ADMIN = "admin", "Admin"

    class VerificationTier(models.TextChoices):
        NONE = "none", "None"
        GREY = "grey", "Grey Verified"
        BLUE_MONTHLY = "blue_monthly", "Blue Tick (Monthly)"
        BLUE_PERMANENT = "blue_permanent", "Blue Tick (Permanent)"

    class BlueTickRequestStatus(models.TextChoices):
        NONE = "none", "None"
        PENDING = "pending", "Pending Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    email = models.EmailField(unique=True, db_index=True)
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30, blank=True)
    city = models.CharField(max_length=100, blank=True, db_index=True)
    preferred_sport = models.CharField(max_length=60, blank=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    avatar_url_static = models.CharField(max_length=500, blank=True)
    cover_photo = models.ImageField(upload_to="covers/", null=True, blank=True)
    cover_url_static = models.CharField(max_length=500, blank=True)
    bio = models.CharField(max_length=240, blank=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.PLAYER, db_index=True)
    is_official = models.BooleanField(default=False, db_index=True)
    verification_tier = models.CharField(
        max_length=24, choices=VerificationTier.choices, default=VerificationTier.NONE, db_index=True
    )
    blue_tick_expires_at = models.DateTimeField(null=True, blank=True)
    blue_tick_request_status = models.CharField(
        max_length=20, choices=BlueTickRequestStatus.choices, default=BlueTickRequestStatus.NONE
    )
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_suspended = models.BooleanField(default=False, db_index=True)
    suspended_reason = models.CharField(max_length=300, blank=True)
    suspended_at = models.DateTimeField(null=True, blank=True)
    booking_limit = models.PositiveSmallIntegerField(default=1)
    can_post = models.BooleanField(default=True)
    can_chat = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        db_table = "users"
        ordering = ["-created_at"]

    def get_effective_badge(self) -> str:
        """Return active badge ('blue', 'grey', or 'none'), checking monthly expiry automatically."""
        if self.is_official or self.verification_tier == self.VerificationTier.BLUE_PERMANENT:
            return "blue"
        if self.verification_tier == self.VerificationTier.BLUE_MONTHLY:
            if self.blue_tick_expires_at and self.blue_tick_expires_at > timezone.now():
                return "blue"
            return "grey" if self.role == self.Role.GROUND_OWNER else "none"
        if self.verification_tier == self.VerificationTier.GREY:
            return "grey"
        return "none"

    def __str__(self):
        return f"{self.name} ({self.role})"


class SuspensionAppeal(models.Model):
    """Appeal submitted by a suspended or restricted user for Admin review."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="suspension_appeals")
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    admin_note = models.CharField(max_length=300, blank=True)
    reviewed_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL, related_name="reviewed_appeals"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "suspension_appeals"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Appeal #{self.id} by {self.user.name} ({self.status})"
