from django.urls import path
from .views import OwnerSupportRequestDetailView, OwnerSupportRequestListCreateView

urlpatterns = [
    path("", OwnerSupportRequestListCreateView.as_view(), name="owner-support-list"),
    path("<int:pk>/", OwnerSupportRequestDetailView.as_view(), name="owner-support-detail"),
]
