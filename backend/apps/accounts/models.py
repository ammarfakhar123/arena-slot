from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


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

    email = models.EmailField(unique=True, db_index=True)
    name = models.CharField(max_length=150)
    phone = models.CharField(max_length=30, blank=True)
    city = models.CharField(max_length=100, blank=True, db_index=True)
    preferred_sport = models.CharField(max_length=60, blank=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)
    bio = models.CharField(max_length=240, blank=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.PLAYER, db_index=True)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    class Meta:
        db_table = "users"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.role})"
