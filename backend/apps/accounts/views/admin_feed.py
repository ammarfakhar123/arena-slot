from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdminUserRole
from apps.deals.models import FeedPost, FeedStory, UserNotification


class AdminFeedDeleteView(APIView):
    permission_classes = [IsAdminUserRole]

    def delete(self, request, pk):
        post = get_object_or_404(FeedPost.objects.select_related("author"), pk=pk)
        author = post.author
        post.delete()
        if author.id != request.user.id:
            UserNotification.objects.create(
                recipient=author,
                actor=request.user,
                notif_type="moderation",
                title="Post Removed by Admin",
                message="One of your Community Feed posts was removed by an administrator for policy review.",
                link="/",
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminStoryDeleteView(APIView):
    permission_classes = [IsAdminUserRole]

    def delete(self, request, pk):
        story = get_object_or_404(FeedStory, pk=pk)
        story.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
