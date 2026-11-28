from django.db.models import Min
from django.db.models.functions import Coalesce
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsGroundOwner, IsHost
from .filters import GroundFilter
from .models import Ground, GroundImage, Sport
from .serializers import (
    GroundImageSerializer,
    HostGroundUpdateSerializer,
    OwnerGroundWriteSerializer,
    PublicGroundSerializer,
    SportSerializer,
)


class SportListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = SportSerializer
    queryset = Sport.objects.all()
    pagination_class = None


class LocationListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        approved = Ground.objects.filter(
            approval_status=Ground.ApprovalStatus.APPROVED, is_active=True
        )
        cities = sorted(set(approved.values_list("city", flat=True)))
        areas_by_city = {}
        for city, area in approved.values_list("city", "area").distinct():
            areas_by_city.setdefault(city, set()).add(area)
        formatted = {k: sorted(v) for k, v in areas_by_city.items()}
        return Response({"cities": cities, "areas_by_city": formatted})


class PublicGroundListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PublicGroundSerializer
    filterset_class = GroundFilter

    def get_queryset(self):
        qs = (
            Ground.objects.filter(
                approval_status=Ground.ApprovalStatus.APPROVED,
                is_active=True,
            )
            .select_related("owner")
            .prefetch_related("ground_sports__sport", "images", "followers")
            .annotate(
                min_effective_price=Min(
                    Coalesce("ground_sports__approved_price", "ground_sports__base_price")
                )
            )
        )
        ordering = self.request.query_params.get("ordering", "-average_rating")
        allowed_orderings = {
            "price_asc": "min_effective_price",
            "price_desc": "-min_effective_price",
            "rating_desc": "-average_rating",
            "-average_rating": "-average_rating",
            "newest": "-created_at",
        }
        return qs.order_by(allowed_orderings.get(ordering, "-average_rating"), "-review_count")


class PublicGroundDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = PublicGroundSerializer

    def get_queryset(self):
        return (
            Ground.objects.filter(
                approval_status=Ground.ApprovalStatus.APPROVED,
                is_active=True,
            )
            .select_related("owner")
            .prefetch_related("ground_sports__sport", "images", "followers")
        )


class OwnerGroundListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsGroundOwner]
    serializer_class = OwnerGroundWriteSerializer
    pagination_class = None

    def get_queryset(self):
        return (
            Ground.objects.filter(owner=self.request.user)
            .prefetch_related("ground_sports__sport", "images")
            .order_by("-created_at")
        )


class OwnerGroundDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsGroundOwner]
    serializer_class = OwnerGroundWriteSerializer

    def get_queryset(self):
        return Ground.objects.filter(owner=self.request.user).prefetch_related(
            "ground_sports__sport", "images"
        )


class OwnerGroundSubmitView(APIView):
    permission_classes = [IsGroundOwner]

    def post(self, request, pk):
        ground = get_object_or_404(Ground, pk=pk, owner=request.user)
        if ground.approval_status == Ground.ApprovalStatus.APPROVED:
            return Response(
                {"detail": "Ground is already approved."}, status=status.HTTP_200_OK
            )
        ground.approval_status = Ground.ApprovalStatus.PENDING_REVIEW
        ground.rejection_reason = ""
        ground.save(update_fields=["approval_status", "rejection_reason", "updated_at"])
        return Response(OwnerGroundWriteSerializer(ground, context={"request": request}).data)


class OwnerGroundImageUploadView(APIView):
    permission_classes = [IsGroundOwner]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request, pk):
        ground = get_object_or_404(Ground, pk=pk, owner=request.user)
        image_file = request.FILES.get("image")
        image_url = request.data.get("image_url", "")
        caption = request.data.get("caption", "")
        is_primary = str(request.data.get("is_primary", "false")).lower() == "true"

        if not image_file and not image_url:
            return Response(
                {"detail": "Provide either an uploaded image file or an image_url."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if is_primary:
            ground.images.update(is_primary=False)
        img = GroundImage.objects.create(
            ground=ground,
            image=image_file,
            image_url=image_url,
            caption=caption,
            is_primary=is_primary or not ground.images.exists(),
            display_order=ground.images.count(),
            is_demo_asset=bool(image_url and not image_file),
        )
        return Response(
            GroundImageSerializer(img, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class OwnerGroundImageDeleteView(APIView):
    permission_classes = [IsGroundOwner]

    def delete(self, request, pk, image_id):
        ground = get_object_or_404(Ground, pk=pk, owner=request.user)
        img = get_object_or_404(GroundImage, pk=image_id, ground=ground)
        img.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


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
