from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.grounds.serializers import PublicGroundSerializer
from .services import RecommendationService


class RecommendationListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        limit = min(int(request.query_params.get("limit", 6)), 20)
        items, mode, description = RecommendationService.get_recommendations(
            user=request.user, limit=limit
        )
        serialized = [
            {
                "ground": PublicGroundSerializer(item["ground"], context={"request": request}).data,
                "score": item["score"],
                "reason": item["reason"],
            }
            for item in items
        ]
        return Response(
            {
                "mode": mode,
                "description": description,
                "results": serialized,
            }
        )
