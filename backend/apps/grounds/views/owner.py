from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsGroundOwner
from ..models import Ground, GroundImage
from ..serializers import GroundImageSerializer, OwnerGroundWriteSerializer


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
