from django.urls import path
from .views import FollowToggleView, FollowedDealsFeedView, FollowedGroundListView

urlpatterns = [
    path("", FollowedGroundListView.as_view(), name="followed-grounds"),
    path("toggle/", FollowToggleView.as_view(), name="follow-toggle"),
    path("feed/", FollowedDealsFeedView.as_view(), name="followed-deals-feed"),
]
