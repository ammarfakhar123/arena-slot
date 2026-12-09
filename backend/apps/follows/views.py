from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsPlayer
from apps.deals.models import Post
from apps.deals.serializers import PostSerializer
from apps.grounds.models import Ground
from apps.grounds.serializers import PublicGroundSerializer
from .models import Follow, UserFollow

User = get_user_model()


class FollowedGroundListView(APIView):
    permission_classes = [IsPlayer]

    def get(self, request):
        ground_ids = Follow.objects.filter(player=request.user).values_list("ground_id", flat=True)
        grounds = (
            Ground.objects.filter(
                id__in=ground_ids,
                approval_status=Ground.ApprovalStatus.APPROVED,
                is_active=True,
            )
            .select_related("owner")
            .prefetch_related("ground_sports__sport", "images", "followers")
        )
        return Response(PublicGroundSerializer(grounds, many=True, context={"request": request}).data)


class FollowToggleView(APIView):
    permission_classes = [IsPlayer]

    def post(self, request):
        ground_id = request.data.get("ground_id")
        ground = get_object_or_404(
            Ground,
            id=ground_id,
            approval_status=Ground.ApprovalStatus.APPROVED,
            is_active=True,
        )
        existing = Follow.objects.filter(player=request.user, ground=ground).first()
        if existing:
            existing.delete()
            followed = False
        else:
            Follow.objects.create(player=request.user, ground=ground)
            followed = True
        return Response(
            {
                "ground_id": ground.id,
                "followed": followed,
                "followers_count": ground.followers.count(),
            },
            status=status.HTTP_200_OK,
        )


class FollowedDealsFeedView(APIView):
    permission_classes = [IsPlayer]

    def get(self, request):
        ground_ids = Follow.objects.filter(player=request.user).values_list("ground_id", flat=True)
        posts = (
            Post.objects.filter(
                ground_id__in=ground_ids,
                is_published=True,
                ground__approval_status=Ground.ApprovalStatus.APPROVED,
            )
            .select_related("ground", "author")
            .order_by("-created_at")
        )
        return Response(PostSerializer(posts, many=True).data)


class UserFollowToggleView(APIView):
    """Follow/unfollow any user profile; official ArenaSlot follow is mandatory and cannot be removed."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        target_id = request.data.get("user_id")
        target = get_object_or_404(User, pk=target_id, is_active=True)
        if target.id == request.user.id:
            return Response({"detail": "You cannot follow yourself."}, status=status.HTTP_400_BAD_REQUEST)

        existing = UserFollow.objects.filter(follower=request.user, following=target).first()
        if existing:
            if existing.is_mandatory or target.is_official:
                return Response(
                    {"detail": "Official ArenaSlot account cannot be unfollowed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            existing.delete()
            followed = False
        else:
            UserFollow.objects.create(
                follower=request.user,
                following=target,
                is_mandatory=bool(target.is_official),
            )
            followed = True

        return Response(
            {
                "user_id": target.id,
                "followed": followed,
                "followers_count": target.user_followers.count(),
                "is_mandatory": bool(target.is_official),
            },
            status=status.HTTP_200_OK,
        )
