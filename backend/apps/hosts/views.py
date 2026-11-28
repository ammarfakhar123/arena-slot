from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsGroundOwner, IsHost
from apps.grounds.models import Ground
from .models import HostAssignment
from .serializers import (
    EligibleHostSerializer,
    HostAssignmentCreateSerializer,
    HostAssignmentSerializer,
)

User = get_user_model()


class EligibleHostListView(generics.ListAPIView):
    permission_classes = [IsGroundOwner]
    serializer_class = EligibleHostSerializer
    pagination_class = None

    def get_queryset(self):
        qs = User.objects.filter(role=User.Role.HOST, is_active=True).order_by("name")
        q = self.request.query_params.get("search")
        if q:
            qs = qs.filter(name__icontains=q) | qs.filter(email__icontains=q)
        return qs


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


class OwnerCreateHostAccountView(APIView):
    """Ground Owner creates a Host login (email + password) and assigns them to a ground."""

    permission_classes = [IsGroundOwner]

    def post(self, request):
        name = (request.data.get("name") or "").strip()
        email = (request.data.get("email") or "").strip().lower()
        phone = (request.data.get("phone") or "").strip()
        password = request.data.get("password") or ""
        ground_id = request.data.get("ground_id")

        if not name or not email or len(password) < 8 or not ground_id:
            raise ValidationError("Name, email, password (min 8 chars), and ground are required.")
        if User.objects.filter(email=email).exists():
            raise ValidationError("An account with this email already exists.")

        ground = get_object_or_404(Ground, pk=ground_id, owner=request.user)
        with transaction.atomic():
            host_user = User.objects.create_user(
                email=email,
                password=password,
                name=name,
                phone=phone,
                city=ground.city,
                role=User.Role.HOST,
            )
            assignment = HostAssignment.objects.create(
                host=host_user,
                ground=ground,
                assigned_by=request.user,
                is_active=True,
            )
        return Response(HostAssignmentSerializer(assignment).data, status=status.HTTP_201_CREATED)
