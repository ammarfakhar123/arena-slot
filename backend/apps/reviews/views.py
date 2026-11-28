from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsPlayer
from .models import Review
from .serializers import ReviewCreateSerializer, ReviewSerializer


class ReviewListCreateView(APIView):
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsPlayer()]
        return [permissions.AllowAny()]

    def get(self, request):
        qs = Review.objects.select_related("player", "ground", "booking")
        ground_id = request.query_params.get("ground")
        if ground_id:
            qs = qs.filter(ground_id=ground_id)
        return Response(ReviewSerializer(qs, many=True).data)

    def post(self, request):
        serializer = ReviewCreateSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        review = serializer.save()
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class MyReviewListView(generics.ListAPIView):
    permission_classes = [IsPlayer]
    serializer_class = ReviewSerializer

    def get_queryset(self):
        return Review.objects.filter(player=self.request.user).select_related(
            "player", "ground", "booking"
        )
