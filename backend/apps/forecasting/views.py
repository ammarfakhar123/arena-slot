from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost
from apps.grounds.models import Ground
from .services import ForecastingService


class DemandForecastView(APIView):
    permission_classes = [IsOwnerOrHost]

    def get(self, request):
        user = request.user
        ground_id = request.query_params.get("ground")
        horizon_days = min(max(int(request.query_params.get("days", 7)), 3), 30)

        if user.role == "ground_owner":
            grounds_qs = Ground.objects.filter(owner=user)
        else:
            grounds_qs = Ground.objects.filter(
                host_assignments__host=user,
                host_assignments__is_active=True,
            ).distinct()

        if ground_id:
            grounds_qs = grounds_qs.filter(id=ground_id)
            if not grounds_qs.exists():
                raise PermissionDenied("You do not have access to this ground's forecast.")

        data = ForecastingService.generate_forecast(
            grounds_qs=grounds_qs, horizon_days=horizon_days
        )
        return Response(data)
