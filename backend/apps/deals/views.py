import json
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost, user_can_manage_ground
from apps.follows.models import Follow
from apps.grounds.models import Ground
from .models import FeedPollVote, FeedPost, FeedReaction, Post, UserNotification
from .serializers import FeedPostSerializer, PostSerializer, UserNotificationSerializer

User = get_user_model()


def _notify_followers_or_community(actor, title, message, notif_type="feed_post", ground=None, link="/deals"):
    """Create notifications for ground followers or recent active users (excluding actor)."""
    recipient_ids = set()
    if ground is not None:
        recipient_ids.update(
            Follow.objects.filter(ground=ground).values_list("player_id", flat=True)
        )
    if not recipient_ids:
        recipient_ids.update(
            User.objects.filter(is_active=True)
            .exclude(id=actor.id)
            .values_list("id", flat=True)[:25]
        )
    recipient_ids.discard(actor.id)
    if not recipient_ids:
        return
    UserNotification.objects.bulk_create(
        [
            UserNotification(
                recipient_id=uid,
                actor=actor,
                notif_type=notif_type,
                title=title[:160],
                message=message[:320],
                link=link,
            )
            for uid in recipient_ids
        ]
    )


class PublicDealListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PostSerializer

    def get_queryset(self):
        qs = Post.objects.filter(
            is_published=True,
            ground__approval_status=Ground.ApprovalStatus.APPROVED,
            ground__is_active=True,
        ).select_related("ground", "author")
        ground_id = self.request.query_params.get("ground")
        post_type = self.request.query_params.get("post_type")
        if ground_id:
            qs = qs.filter(ground_id=ground_id)
        if post_type:
            qs = qs.filter(post_type=post_type)
        return qs


class ManageDealListCreateView(APIView):
    permission_classes = [IsOwnerOrHost]

    def get(self, request):
        if request.user.role == "ground_owner":
            qs = Post.objects.filter(ground__owner=request.user)
        else:
            qs = Post.objects.filter(
                ground__host_assignments__host=request.user,
                ground__host_assignments__is_active=True,
            ).distinct()
        ground_id = request.query_params.get("ground")
        if ground_id:
            qs = qs.filter(ground_id=ground_id)
        return Response(PostSerializer(qs.select_related("ground", "author"), many=True).data)

    def post(self, request):
        serializer = PostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ground = serializer.validated_data["ground"]
        if not user_can_manage_ground(request.user, ground):
            raise PermissionDenied("You cannot post updates for a ground you do not manage.")
        post = serializer.save(author=request.user)
        _notify_followers_or_community(
            actor=request.user,
            title=f"New {post.get_post_type_display()} from {ground.name}",
            message=post.title,
            notif_type="deal",
            ground=ground,
            link="/deals",
        )
        return Response(PostSerializer(post).data, status=status.HTTP_201_CREATED)


class ManageDealDetailView(APIView):
    permission_classes = [IsOwnerOrHost]

    def patch(self, request, pk):
        post = get_object_or_404(Post.objects.select_related("ground"), pk=pk)
        if not user_can_manage_ground(request.user, post.ground):
            raise PermissionDenied("You cannot edit updates for this ground.")
        serializer = PostSerializer(post, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        if "ground" in serializer.validated_data and not user_can_manage_ground(
            request.user, serializer.validated_data["ground"]
        ):
            raise PermissionDenied("You cannot move a post to a ground you do not manage.")
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        post = get_object_or_404(Post.objects.select_related("ground"), pk=pk)
        if not user_can_manage_ground(request.user, post.ground):
            raise PermissionDenied("You cannot delete updates for this ground.")
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class CommunityFeedListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        qs = (
            FeedPost.objects.select_related("author", "ground")
            .prefetch_related("reactions", "poll_votes")
            .order_by("-created_at")
        )
        post_format = request.query_params.get("post_format")
        author_role = request.query_params.get("author_role")
        if post_format:
            qs = qs.filter(post_format=post_format)
        if author_role:
            qs = qs.filter(author__role=author_role)
        serializer = FeedPostSerializer(qs[:50], many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
        raw_options = data.get("poll_options")
        if isinstance(raw_options, str):
            try:
                data["poll_options"] = json.loads(raw_options)
            except Exception:
                data["poll_options"] = [line.strip() for line in raw_options.splitlines() if line.strip()]

        serializer = FeedPostSerializer(data=data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        ground = serializer.validated_data.get("ground")
        if ground and request.user.role in ("ground_owner", "host") and not user_can_manage_ground(request.user, ground):
            raise PermissionDenied("You can only tag grounds you manage.")

        feed_post = serializer.save(author=request.user)
        snippet = feed_post.poll_question or feed_post.caption or f"Shared a new {feed_post.post_format}"
        role_label = "Ground Owner" if request.user.role == "ground_owner" else request.user.role.title()
        _notify_followers_or_community(
            actor=request.user,
            title=f"{request.user.name} ({role_label}) posted on Feed",
            message=snippet[:200],
            notif_type="feed_post",
            ground=ground,
            link="/deals",
        )
        refreshed = (
            FeedPost.objects.select_related("author", "ground")
            .prefetch_related("reactions", "poll_votes")
            .get(pk=feed_post.pk)
        )
        return Response(
            FeedPostSerializer(refreshed, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class CommunityFeedDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        post = get_object_or_404(FeedPost, pk=pk)
        if post.author_id != request.user.id:
            raise PermissionDenied("You can only delete your own feed posts.")
        post.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class FeedReactView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        post = get_object_or_404(FeedPost, pk=pk)
        reaction_type = request.data.get("reaction_type", FeedReaction.ReactionType.LIKE)
        valid_types = {choice[0] for choice in FeedReaction.ReactionType.choices}
        if reaction_type not in valid_types:
            raise ValidationError({"reaction_type": "Invalid reaction type."})

        existing = FeedReaction.objects.filter(post=post, user=request.user).first()
        if existing and existing.reaction_type == reaction_type:
            existing.delete()
        elif existing:
            existing.reaction_type = reaction_type
            existing.save(update_fields=["reaction_type"])
        else:
            FeedReaction.objects.create(post=post, user=request.user, reaction_type=reaction_type)
            if post.author_id != request.user.id:
                UserNotification.objects.create(
                    recipient=post.author,
                    actor=request.user,
                    notif_type="reaction",
                    title=f"{request.user.name} reacted ({reaction_type}) to your post",
                    message=(post.poll_question or post.caption or "Your community feed post")[:200],
                    link="/deals",
                )

        refreshed = (
            FeedPost.objects.select_related("author", "ground")
            .prefetch_related("reactions", "poll_votes")
            .get(pk=post.pk)
        )
        return Response(FeedPostSerializer(refreshed, context={"request": request}).data)


class FeedPollVoteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        post = get_object_or_404(FeedPost, pk=pk)
        if post.post_format != FeedPost.PostFormat.POLL or not post.poll_options:
            raise ValidationError("This post is not an active poll.")
        try:
            option_index = int(request.data.get("option_index"))
        except (TypeError, ValueError):
            raise ValidationError({"option_index": "Valid option index is required."})
        if option_index < 0 or option_index >= len(post.poll_options):
            raise ValidationError({"option_index": "Option index out of range."})

        vote, created = FeedPollVote.objects.update_or_create(
            post=post,
            user=request.user,
            defaults={"option_index": option_index},
        )
        if created and post.author_id != request.user.id:
            UserNotification.objects.create(
                recipient=post.author,
                actor=request.user,
                notif_type="poll_vote",
                title=f"{request.user.name} voted on your poll",
                message=f"Voted '{post.poll_options[option_index]}' on: {post.poll_question}"[:200],
                link="/deals",
            )

        refreshed = (
            FeedPost.objects.select_related("author", "ground")
            .prefetch_related("reactions", "poll_votes")
            .get(pk=post.pk)
        )
        return Response(FeedPostSerializer(refreshed, context={"request": request}).data)


class UserNotificationListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = UserNotification.objects.filter(recipient=request.user).select_related("actor")
        unread_count = qs.filter(is_read=False).count()
        return Response(
            {
                "unread_count": unread_count,
                "results": UserNotificationSerializer(qs[:30], many=True).data,
            }
        )


class UserNotificationMarkReadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        notif_id = request.data.get("notification_id")
        qs = UserNotification.objects.filter(recipient=request.user, is_read=False)
        if notif_id:
            qs = qs.filter(id=notif_id)
        qs.update(is_read=True)
        unread_count = UserNotification.objects.filter(recipient=request.user, is_read=False).count()
        return Response({"unread_count": unread_count})
