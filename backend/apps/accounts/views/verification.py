from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.deals.models import FeedPost
from apps.deals.serializers import FeedPostSerializer
from apps.follows.models import Follow, UserFollow
from apps.grounds.models import Ground
from apps.grounds.serializers import PublicGroundSerializer
from apps.payments.services import PaymentService
from ..serializers import resolve_user_avatar, resolve_user_cover

User = get_user_model()

MIN_FOLLOWERS_FOR_PERMANENT_BLUE_TICK = 1000


def _serialize_public_profile(target_user, request):
    follow_rel = None
    if request.user.is_authenticated:
        follow_rel = UserFollow.objects.filter(follower=request.user, following=target_user).first()

    grounds_qs = (
        Ground.objects.filter(owner=target_user, approval_status=Ground.ApprovalStatus.APPROVED, is_active=True)
        .prefetch_related("ground_sports__sport", "images", "followers")
    )
    posts_qs = (
        FeedPost.objects.filter(author=target_user)
        .select_related("author", "ground", "reposted_from", "reposted_from__author", "reposted_from__ground")
        .prefetch_related("reactions", "poll_votes", "comments__author", "reposts")
        .order_by("-created_at")[:30]
    )

    return {
        "id": target_user.id,
        "name": target_user.name,
        "email": target_user.email if request.user.is_authenticated and request.user.id == target_user.id else "",
        "role": target_user.role,
        "city": target_user.city,
        "preferred_sport": target_user.preferred_sport,
        "bio": target_user.bio,
        "avatar_url": resolve_user_avatar(target_user, request),
        "cover_url": resolve_user_cover(target_user, request),
        "is_official": target_user.is_official,
        "verification_tier": target_user.verification_tier,
        "verified_badge": target_user.get_effective_badge(),
        "blue_tick_expires_at": target_user.blue_tick_expires_at,
        "blue_tick_request_status": target_user.blue_tick_request_status,
        "followers_count": target_user.user_followers.count(),
        "following_count": target_user.user_following.count(),
        "followed_grounds_count": target_user.followed_grounds.count(),
        "is_suspended": target_user.is_suspended,
        "suspended_reason": target_user.suspended_reason if (request.user.is_authenticated and request.user.id == target_user.id) else "",
        "booking_limit": target_user.booking_limit,
        "can_post": target_user.can_post,
        "can_chat": target_user.can_chat,
        "is_followed": bool(follow_rel),
        "is_mandatory_follow": bool(follow_rel and follow_rel.is_mandatory) or target_user.is_official,
        "owned_grounds": PublicGroundSerializer(grounds_qs, many=True, context={"request": request}).data,
        "posts": FeedPostSerializer(posts_qs, many=True, context={"request": request}).data,
        "created_at": target_user.created_at,
    }


class PublicUserProfileView(APIView):
    """Facebook-style public profile view for Official ArenaSlot, Ground Owners, and Players."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        target_user = get_object_or_404(User, pk=pk, is_active=True)
        return Response(_serialize_public_profile(target_user, request))


class OfficialAccountView(APIView):
    """Return the official ArenaSlot profile summary."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        official = User.objects.filter(is_official=True, is_active=True).first()
        if not official:
            return Response({"detail": "Official ArenaSlot account is not configured yet."}, status=status.HTTP_404_NOT_FOUND)
        return Response(_serialize_public_profile(official, request))


class ApplyBlueTickView(APIView):
    """Apply for a Permanent Blue Tick (requires >= 1,000 followers on user or ground)."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        ground_id = request.data.get("ground_id")
        if ground_id:
            ground = get_object_or_404(Ground, pk=ground_id)
            if ground.owner_id != request.user.id:
                raise PermissionDenied("You can only apply for verification on your own ground.")
            followers_count = ground.followers.count()
            if followers_count < MIN_FOLLOWERS_FOR_PERMANENT_BLUE_TICK:
                raise ValidationError(
                    f"Permanent Blue Tick requires at least 1,000 followers. {ground.name} currently has {followers_count} followers. You can purchase a Blue Tick for PKR 100/month instead."
                )
            ground.blue_tick_request_status = "pending"
            ground.save(update_fields=["blue_tick_request_status", "updated_at"])
            return Response(
                {
                    "target": "ground",
                    "ground_id": ground.id,
                    "blue_tick_request_status": ground.blue_tick_request_status,
                    "detail": f"Permanent Blue Tick application submitted for {ground.name}. Admin will review shortly.",
                }
            )

        user = request.user
        followers_count = user.user_followers.count()
        if followers_count < MIN_FOLLOWERS_FOR_PERMANENT_BLUE_TICK:
            raise ValidationError(
                f"Permanent Blue Tick requires at least 1,000 followers. You currently have {followers_count} followers. You can purchase a Blue Tick for PKR 100/month instead."
            )
        user.blue_tick_request_status = User.BlueTickRequestStatus.PENDING
        user.save(update_fields=["blue_tick_request_status", "updated_at"])
        return Response(
            {
                "target": "user",
                "user_id": user.id,
                "blue_tick_request_status": user.blue_tick_request_status,
                "detail": "Permanent Blue Tick application submitted! Admin will review your 1,000+ follower milestone shortly.",
            }
        )


class PurchaseBlueTickView(APIView):
    """Initiate a PKR 100/month Easypaisa payment for a monthly Blue Tick (user or ground)."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        ground_id = request.data.get("ground_id")
        idempotency_key = (request.data.get("idempotency_key") or "").strip()
        phone = (request.data.get("phone") or "").strip()
        if not idempotency_key:
            raise ValidationError("idempotency_key is required.")

        ground = None
        if ground_id:
            ground = get_object_or_404(Ground, pk=ground_id)
            if ground.owner_id != request.user.id:
                raise PermissionDenied("You can only purchase verification for your own ground.")

        payment, gateway = PaymentService.initiate_blue_tick_payment(
            user=request.user,
            idempotency_key=idempotency_key,
            ground=ground,
            phone=phone,
        )
        return Response(
            {
                "payment": {
                    "id": payment.id,
                    "transaction_id": payment.transaction_id,
                    "amount": str(payment.amount),
                    "status": payment.status,
                    "payment_type": payment.payment_type,
                },
                "gateway": gateway,
            },
            status=status.HTTP_201_CREATED,
        )


def _serialize_connection_user(u, viewer, my_following_ids, request):
    return {
        "id": u.id,
        "name": u.name,
        "role": u.role,
        "city": u.city,
        "avatar_url": resolve_user_avatar(u, request),
        "verified_badge": u.get_effective_badge(),
        "is_official": u.is_official,
        "is_followed_by_me": (u.id in my_following_ids) if (viewer and viewer.is_authenticated) else False,
        "is_mandatory": bool(u.is_official),
    }


class UserConnectionsView(APIView):
    """Return a user's followers, followed users, and followed grounds for profile modal inspection."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        target = get_object_or_404(User, pk=pk, is_active=True)
        viewer = request.user if request.user.is_authenticated else None
        my_following_ids = set(
            UserFollow.objects.filter(follower=viewer).values_list("following_id", flat=True)
        ) if viewer else set()

        follower_links = (
            UserFollow.objects.filter(following=target).select_related("follower").order_by("-created_at")[:100]
        )
        following_links = (
            UserFollow.objects.filter(follower=target).select_related("following").order_by("-is_mandatory", "-created_at")[:100]
        )
        ground_links = (
            Follow.objects.filter(player=target)
            .select_related("ground")
            .prefetch_related("ground__images")
            .order_by("-created_at")[:50]
        )

        followers = [_serialize_connection_user(f.follower, viewer, my_following_ids, request) for f in follower_links]
        following_users = [_serialize_connection_user(f.following, viewer, my_following_ids, request) for f in following_links]
        following_grounds = []
        for g_link in ground_links:
            g = g_link.ground
            first_img = g.images.first()
            img_url = ""
            if first_img:
                img_url = (
                    request.build_absolute_uri(first_img.image.url)
                    if getattr(first_img, "image", None)
                    else (first_img.image_url or "")
                )
            following_grounds.append(
                {
                    "id": g.id,
                    "name": g.name,
                    "city": g.city,
                    "area": g.area,
                    "verified_badge": g.get_effective_badge(),
                    "image_url": img_url,
                }
            )

        return Response(
            {
                "user_id": target.id,
                "followers": followers,
                "following_users": following_users,
                "following_grounds": following_grounds,
            }
        )
