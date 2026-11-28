from django.urls import path
from .views import (
    EligibleHostListView,
    MyHostAssignmentsView,
    OwnerCreateHostAccountView,
    OwnerHostAssignmentDetailView,
    OwnerHostAssignmentListCreateView,
)

urlpatterns = [
    path("eligible/", EligibleHostListView.as_view(), name="eligible-hosts"),
    path("create-account/", OwnerCreateHostAccountView.as_view(), name="owner-create-host"),
    path("assignments/", OwnerHostAssignmentListCreateView.as_view(), name="host-assignments"),
    path(
        "assignments/<int:pk>/",
        OwnerHostAssignmentDetailView.as_view(),
        name="host-assignment-detail",
    ),
    path("my-assignments/", MyHostAssignmentsView.as_view(), name="my-host-assignments"),
]
