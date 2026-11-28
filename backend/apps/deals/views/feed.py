import json
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import user_can_manage_ground
from ..models import FeedPollVote, FeedPost, FeedReaction, UserNotification
from ..serializers import FeedPostSerializer
from ..services import notify_followers_or_community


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
        notify_followers_or_community(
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

        _, created = FeedPollVote.objects.update_or_create(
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
