from rest_framework import generics
from apps.accounts.permissions import IsGroundOwner
from .models import SupportRequest
from .serializers import SupportRequestSerializer


class OwnerSupportRequestListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsGroundOwner]
    serializer_class = SupportRequestSerializer

    def get_queryset(self):
        return SupportRequest.objects.filter(owner=self.request.user).select_related("ground")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class OwnerSupportRequestDetailView(generics.RetrieveAPIView):
    permission_classes = [IsGroundOwner]
    serializer_class = SupportRequestSerializer

    def get_queryset(self):
        return SupportRequest.objects.filter(owner=self.request.user).select_related("ground")
