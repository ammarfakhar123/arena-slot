from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from ..serializers import ChatMessageSerializer, DiscountCouponSerializer, IssueCouponSerializer
from ..services import ChatService


class IssueCouponView(APIView):
    """Allow ground owner to issue a negotiation discount coupon inside a conversation."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, thread_id):
        thread = ChatService.get_authorized_thread(request.user, thread_id)
        serializer = IssueCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        coupon, msg = ChatService.issue_coupon(
            request.user,
            thread,
            discount_type=serializer.validated_data["discount_type"],
            discount_value=serializer.validated_data["discount_value"],
            note=serializer.validated_data.get("note", ""),
        )
        return Response(
            {
                "coupon": DiscountCouponSerializer(coupon).data,
                "message": ChatMessageSerializer(msg).data,
            },
            status=status.HTTP_201_CREATED,
        )
