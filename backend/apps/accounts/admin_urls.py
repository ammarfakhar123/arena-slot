from django.urls import path
from .admin_views import (
    AdminBookingListView,
    AdminFeedDeleteView,
    AdminGroundDecisionView,
    AdminGroundListView,
    AdminOverviewView,
    AdminStoryDeleteView,
    AdminSupportListView,
    AdminSupportResolveView,
    AdminUserListView,
    AdminUserToggleSuspendView,
    AdminUserWarnView,
)

urlpatterns = [
    path("overview/", AdminOverviewView.as_view(), name="admin-overview"),
    path("users/", AdminUserListView.as_view(), name="admin-users"),
    path("users/<int:pk>/toggle-suspend/", AdminUserToggleSuspendView.as_view(), name="admin-user-suspend"),
    path("users/<int:pk>/warn/", AdminUserWarnView.as_view(), name="admin-user-warn"),
    path("grounds/", AdminGroundListView.as_view(), name="admin-grounds"),
    path("grounds/<int:pk>/decision/", AdminGroundDecisionView.as_view(), name="admin-ground-decision"),
    path("bookings/", AdminBookingListView.as_view(), name="admin-bookings"),
    path("support/", AdminSupportListView.as_view(), name="admin-support-list"),
    path("support/<int:pk>/", AdminSupportResolveView.as_view(), name="admin-support-resolve"),
    path("feed/<int:pk>/", AdminFeedDeleteView.as_view(), name="admin-feed-delete"),
    path("stories/<int:pk>/", AdminStoryDeleteView.as_view(), name="admin-story-delete"),
]
