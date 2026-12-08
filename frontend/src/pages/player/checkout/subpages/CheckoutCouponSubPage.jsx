import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingsApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage, formatPKR } from '../../../../utils/format';
import CheckoutCouponSection from '../../../../components/checkout/CheckoutCouponSection';

export default function CheckoutCouponSubPage({ booking, bookingId, gatewaySession }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [couponCode, setCouponCode] = useState('');

  const applyCouponMutation = useMutation({
    mutationFn: () => bookingsApi.applyCoupon(bookingId, couponCode),
    onSuccess: (updated) => {
      queryClient.setQueryData(['booking-detail', bookingId], updated);
      setCouponCode('');
      pushToast(
        `Coupon ${updated.applied_coupon_code} applied! Saved ${formatPKR(updated.discount_amount)}.`,
        'success'
      );
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Invalid coupon code.'), 'error'),
  });

  if (booking.status === 'confirmed' || gatewaySession || booking.applied_coupon_code) {
    return null;
  }

  return (
    <CheckoutCouponSection
      couponCode={couponCode}
      onCouponCodeChange={setCouponCode}
      onApply={() => applyCouponMutation.mutate()}
      pending={applyCouponMutation.isPending}
    />
  );
}
