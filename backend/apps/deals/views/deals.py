from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost, user_can_manage_ground
from apps.grounds.models import Ground
from ..models import Post
from ..serializers import PostSerializer
from ..services import notify_followers_or_community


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
        notify_followers_or_community(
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
