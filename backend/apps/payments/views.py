from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost, IsPlayer
from .models import Payment
from .serializers import PaymentInitiateSerializer, PaymentSerializer, PaymentVerifySerializer
from .services import PaymentService


class PaymentInitiateView(APIView):
    permission_classes = [IsPlayer]

    def post(self, request):
        serializer = PaymentInitiateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment, init_payload = PaymentService.initiate_booking_payment(
            player=request.user,
            booking_id=serializer.validated_data["booking_id"],
            idempotency_key=serializer.validated_data["idempotency_key"],
            phone=serializer.validated_data.get("phone", ""),
        )
        return Response(
            {
                "payment": PaymentSerializer(payment).data,
                "gateway": init_payload,
            },
            status=status.HTTP_201_CREATED,
        )


class PaymentVerifyView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = PaymentVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment = PaymentService.verify_payment(
            user=request.user,
            transaction_id=serializer.validated_data["transaction_id"],
            verification_token=serializer.validated_data.get("verification_token", ""),
            simulated_outcome=serializer.validated_data.get("simulated_outcome", "successful"),
        )
        return Response(PaymentSerializer(payment).data)


class MyPaymentListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PaymentSerializer

    def get_queryset(self):
        return Payment.objects.filter(payer=self.request.user).select_related("booking", "subscription")


class ManagedPaymentListView(generics.ListAPIView):
    permission_classes = [IsOwnerOrHost]
    serializer_class = PaymentSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == "ground_owner":
            return Payment.objects.filter(booking__ground__owner=user).select_related("booking")
        return Payment.objects.filter(
            booking__ground__host_assignments__host=user,
            booking__ground__host_assignments__is_active=True,
        ).select_related("booking").distinct()
