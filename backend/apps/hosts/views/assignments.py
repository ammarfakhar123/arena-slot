from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsGroundOwner, IsHost
from ..models import HostAssignment
from ..serializers import HostAssignmentCreateSerializer, HostAssignmentSerializer


class OwnerHostAssignmentListCreateView(APIView):
    permission_classes = [IsGroundOwner]

    def get(self, request):
        qs = HostAssignment.objects.filter(ground__owner=request.user).select_related(
            "host", "ground"
        )
        return Response(HostAssignmentSerializer(qs, many=True).data)

    def post(self, request):
        serializer = HostAssignmentCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        host = serializer.validated_data["host"]
        ground = serializer.validated_data["ground"]
        assignment, created = HostAssignment.objects.update_or_create(
            host=host,
            ground=ground,
            defaults={"assigned_by": request.user, "is_active": True},
        )
        return Response(
            HostAssignmentSerializer(assignment).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class OwnerHostAssignmentDetailView(APIView):
    permission_classes = [IsGroundOwner]

    def patch(self, request, pk):
        assignment = get_object_or_404(HostAssignment, pk=pk, ground__owner=request.user)
        if "is_active" in request.data:
            assignment.is_active = bool(request.data["is_active"])
            assignment.save(update_fields=["is_active"])
        return Response(HostAssignmentSerializer(assignment).data)

    def delete(self, request, pk):
        assignment = get_object_or_404(HostAssignment, pk=pk, ground__owner=request.user)
        assignment.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MyHostAssignmentsView(generics.ListAPIView):
    permission_classes = [IsHost]
    serializer_class = HostAssignmentSerializer
    pagination_class = None

    def get_queryset(self):
        return HostAssignment.objects.filter(host=self.request.user, is_active=True).select_related(
            "host", "ground"
        )
