from django.urls import path
from .views import (
    ChatMessageListCreateView,
    ChatPeopleSearchView,
    ChatThreadListCreateView,
    CommunityGroupJoinToggleView,
    CommunityGroupListCreateView,
    GroupMessageListCreateView,
    IssueCouponView,
)

urlpatterns = [
    path("threads/", ChatThreadListCreateView.as_view(), name="chat-threads"),
    path("threads/<int:thread_id>/messages/", ChatMessageListCreateView.as_view(), name="chat-messages"),
    path("threads/<int:thread_id>/issue-coupon/", IssueCouponView.as_view(), name="chat-issue-coupon"),
    path("people/", ChatPeopleSearchView.as_view(), name="chat-people"),
    path("groups/", CommunityGroupListCreateView.as_view(), name="community-groups"),
    path("groups/<int:pk>/join/", CommunityGroupJoinToggleView.as_view(), name="community-group-join"),
    path("groups/<int:pk>/messages/", GroupMessageListCreateView.as_view(), name="community-group-messages"),
]
