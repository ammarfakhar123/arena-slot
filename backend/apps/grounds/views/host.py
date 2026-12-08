from rest_framework import generics
from apps.accounts.permissions import IsHost
from ..models import Ground
from ..serializers import HostGroundUpdateSerializer


class HostAssignedGroundListView(generics.ListAPIView):
    permission_classes = [IsHost]
    serializer_class = HostGroundUpdateSerializer
    pagination_class = None

    def get_queryset(self):
        return (
            Ground.objects.filter(
                host_assignments__host=self.request.user,
                host_assignments__is_active=True,
            )
            .select_related("owner")
            .prefetch_related("ground_sports__sport", "images")
            .distinct()
        )


class HostAssignedGroundDetailView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsHost]
    serializer_class = HostGroundUpdateSerializer

    def get_queryset(self):
        return (
            Ground.objects.filter(
                host_assignments__host=self.request.user,
                host_assignments__is_active=True,
            )
            .select_related("owner")
            .prefetch_related("ground_sports__sport", "images")
            .distinct()
        )
