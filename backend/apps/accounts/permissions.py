from rest_framework import permissions


class IsPlayer(permissions.BasePermission):
    """Allow access only to authenticated users with the Player role."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "player")


class IsGroundOwner(permissions.BasePermission):
    """Allow access only to authenticated users with the Ground Owner role."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "ground_owner")


class IsHost(permissions.BasePermission):
    """Allow access only to authenticated users with the Host role."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "host")


class IsOwnerOrHost(permissions.BasePermission):
    """Allow access to Ground Owners or Hosts (object-level scoping still required)."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in ("ground_owner", "host")
        )


class IsAdminUserRole(permissions.BasePermission):
    """Allow access only to ArenaSlot Admin users."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.role == "admin" or request.user.is_superuser)
        )


def user_can_manage_ground(user, ground) -> bool:
    """Return True if user owns the ground or is actively assigned as a host to it."""
    if not user or not user.is_authenticated:
        return False
    if user.role == "ground_owner":
        return ground.owner_id == user.id
    if user.role == "host":
        return ground.host_assignments.filter(host_id=user.id, is_active=True).exists()
    return False
