from django.db.models import Min
from django.db.models.functions import Coalesce
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from ..filters import GroundFilter
from ..models import Ground, Sport
from ..serializers import PublicGroundSerializer, SportSerializer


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
