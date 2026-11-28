from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.accounts.permissions import IsOwnerOrHost, IsPlayer, user_can_manage_ground
from apps.slots.services import SlotService
from .models import Booking
from .serializers import BookingCancelSerializer, BookingCreateSerializer, BookingSerializer
from .services import BookingService


class PlayerBookingListCreateView(APIView):
    permission_classes = [IsPlayer]

    def get(self, request):
        SlotService.release_expired_reservations()
        BookingService.sync_completed_bookings(Booking.objects.filter(player=request.user))
        qs = (
            Booking.objects.filter(player=request.user)
            .select_related("ground", "sport", "slot", "player")
            .prefetch_related("payments")
        )
        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        return Response(BookingSerializer(qs, many=True).data)

    def post(self, request):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = BookingService.create_booking(
            player=request.user,
            slot_id=serializer.validated_data["slot_ids"][0],
            slot_ids=serializer.validated_data["slot_ids"],
            sport_id=serializer.validated_data.get("sport_id"),
        )
        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class PlayerBookingDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookingSerializer

    def get_object(self):
        booking = get_object_or_404(
            Booking.objects.select_related("ground", "sport", "slot", "player").prefetch_related(
                "payments"
            ),
            pk=self.kwargs["pk"],
        )
        BookingService.sync_completed_bookings(Booking.objects.filter(id=booking.id))
        booking.refresh_from_db()
        if booking.player_id == self.request.user.id or user_can_manage_ground(
            self.request.user, booking.ground
        ):
            return booking
        raise PermissionDenied("You do not have access to this booking.")


class BookingCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        booking = get_object_or_404(Booking.objects.select_related("ground", "slot"), pk=pk)
        serializer = BookingCancelSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cancelled = BookingService.cancel_booking(
            booking=booking,
            actor=request.user,
            reason=serializer.validated_data.get("reason", ""),
        )
        return Response(BookingSerializer(cancelled).data)


class BookingApplyCouponView(APIView):
    permission_classes = [IsPlayer]

    def post(self, request, pk):
        from apps.chat.models import DiscountCoupon

        code = (request.data.get("code") or "").strip().upper()
        if not code:
            raise ValidationError("Please enter a coupon code.")

        with transaction.atomic():
            booking = get_object_or_404(
                Booking.objects.select_for_update().select_related("ground"), pk=pk
            )
            if booking.player_id != request.user.id:
                raise PermissionDenied("You do not own this booking.")
            if booking.status not in (Booking.Status.AWAITING_PAYMENT, Booking.Status.PENDING):
                raise ValidationError("Coupons can only be applied before payment is completed.")
            if booking.applied_coupon_code:
                raise ValidationError("A discount coupon has already been applied to this booking.")

            coupon = (
                DiscountCoupon.objects.select_for_update()
                .filter(code=code, is_active=True, is_used=False)
                .first()
            )
            if not coupon or coupon.ground_id != booking.ground_id:
                raise ValidationError("Invalid or expired coupon code for this ground.")
            if coupon.player_id and coupon.player_id != request.user.id:
                raise PermissionDenied("This coupon was issued for another player.")

            if coupon.discount_type == DiscountCoupon.DiscountType.PERCENT:
                discount = (booking.total_amount * coupon.discount_value / Decimal("100")).quantize(
                    Decimal("0.01")
                )
            else:
                discount = min(coupon.discount_value, booking.total_amount)

            new_total = max(Decimal("100.00"), booking.total_amount - discount)
            actual_discount = booking.total_amount - new_total

            booking.discount_amount = actual_discount
            booking.applied_coupon_code = coupon.code
            booking.total_amount = new_total
            booking.save(
                update_fields=["discount_amount", "applied_coupon_code", "total_amount", "updated_at"]
            )
            coupon.is_used = True
            coupon.save(update_fields=["is_used"])

        return Response(BookingSerializer(booking).data)


class ManagedBookingListView(generics.ListAPIView):
    """Owner or Host bookings scoped strictly to owned or assigned grounds."""

    permission_classes = [IsOwnerOrHost]
    serializer_class = BookingSerializer

    def get_queryset(self):
        SlotService.release_expired_reservations()
        user = self.request.user
        if user.role == "ground_owner":
            qs = Booking.objects.filter(ground__owner=user)
        else:
            qs = Booking.objects.filter(
                ground__host_assignments__host=user,
                ground__host_assignments__is_active=True,
            ).distinct()

        BookingService.sync_completed_bookings(qs)
        qs = qs.select_related("ground", "sport", "slot", "player").prefetch_related("payments")

        ground_id = self.request.query_params.get("ground")
        status_filter = self.request.query_params.get("status")
        slot_date = self.request.query_params.get("date")
        search = self.request.query_params.get("search")

        if ground_id:
            qs = qs.filter(ground_id=ground_id)
        if status_filter:
            qs = qs.filter(status=status_filter)
        if slot_date:
            qs = qs.filter(slot__slot_date=slot_date)
        if search:
            qs = qs.filter(booking_reference__icontains=search) | qs.filter(
                player__name__icontains=search
            )
        return qs.order_by("-created_at")
