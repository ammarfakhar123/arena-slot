from django.urls import path
from .views import (
    CommunityFeedDetailView,
    CommunityFeedListCreateView,
    FeedPollVoteView,
    FeedReactView,
    ManageDealDetailView,
    ManageDealListCreateView,
    PublicDealListView,
    UserNotificationListView,
    UserNotificationMarkReadView,
)

urlpatterns = [
    path("", PublicDealListView.as_view(), name="public-deal-list"),
    path("manage/", ManageDealListCreateView.as_view(), name="manage-deal-list"),
    path("manage/<int:pk>/", ManageDealDetailView.as_view(), name="manage-deal-detail"),
    path("feed/", CommunityFeedListCreateView.as_view(), name="community-feed-list"),
    path("feed/<int:pk>/", CommunityFeedDetailView.as_view(), name="community-feed-detail"),
    path("feed/<int:pk>/react/", FeedReactView.as_view(), name="community-feed-react"),
    path("feed/<int:pk>/vote/", FeedPollVoteView.as_view(), name="community-feed-vote"),
    path("notifications/", UserNotificationListView.as_view(), name="user-notifications"),
    path("notifications/mark-read/", UserNotificationMarkReadView.as_view(), name="user-notifications-mark-read"),
]
