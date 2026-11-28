from django.urls import path
from .views import (
    HostAssignedGroundDetailView,
    HostAssignedGroundListView,
    LocationListView,
    OwnerGroundDetailView,
    OwnerGroundImageDeleteView,
    OwnerGroundImageUploadView,
    OwnerGroundListCreateView,
    OwnerGroundSubmitView,
    PublicGroundDetailView,
    PublicGroundListView,
    SportListView,
)

urlpatterns = [
    path("", PublicGroundListView.as_view(), name="ground-list"),
    path("sports/", SportListView.as_view(), name="sport-list"),
    path("locations/", LocationListView.as_view(), name="location-list"),
    path("mine/", OwnerGroundListCreateView.as_view(), name="owner-ground-list"),
    path("mine/<int:pk>/", OwnerGroundDetailView.as_view(), name="owner-ground-detail"),
    path("mine/<int:pk>/submit/", OwnerGroundSubmitView.as_view(), name="owner-ground-submit"),
    path("mine/<int:pk>/images/", OwnerGroundImageUploadView.as_view(), name="owner-ground-image-upload"),
    path(
        "mine/<int:pk>/images/<int:image_id>/",
        OwnerGroundImageDeleteView.as_view(),
        name="owner-ground-image-delete",
    ),
    path("assigned/", HostAssignedGroundListView.as_view(), name="host-ground-list"),
    path("assigned/<int:pk>/", HostAssignedGroundDetailView.as_view(), name="host-ground-detail"),
    path("<int:pk>/", PublicGroundDetailView.as_view(), name="ground-detail"),
]
