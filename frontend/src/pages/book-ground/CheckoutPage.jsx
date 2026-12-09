import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingsApi, paymentsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR } from '../../utils/format';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';

import CheckoutSummarySection from './CheckoutSummarySection';
import CheckoutCouponSection from './CheckoutCouponSection';
import CheckoutPaymentSection from './CheckoutPaymentSection';

export default function CheckoutPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(user?.phone || '');
  const [couponCode, setCouponCode] = useState('');
  const [gatewaySession, setGatewaySession] = useState(null);

  const { data: booking, isLoading, isError, refetch } = useQuery({
    queryKey: ['booking-detail', bookingId],
    queryFn: () => bookingsApi.getBooking(bookingId),
  });

  const applyCouponMutation = useMutation({
    mutationFn: () => bookingsApi.applyCoupon(bookingId, couponCode),
    onSuccess: (updated) => {
      queryClient.setQueryData(['booking-detail', bookingId], updated);
      setCouponCode('');
      pushToast(`Coupon ${updated.applied_coupon_code} applied! Saved ${formatPKR(updated.discount_amount)}.`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Invalid coupon code.'), 'error'),
  });

  const initiateMutation = useMutation({
    mutationFn: () =>
      paymentsApi.initiatePayment({
        booking_id: Number(bookingId),
        idempotency_key: `bkg-${bookingId}-${Date.now()}`,
        phone,
      }),
    onSuccess: (res) => {
      if (res.gateway?.already_confirmed) {
        navigate(`/payment/result/${res.payment.transaction_id}`, { state: { payment: res.payment } });
        return;
      }
      setGatewaySession(res);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to initiate payment.'), 'error'),
  });

  const verifyMutation = useMutation({
    mutationFn: (simulatedOutcome) =>
      paymentsApi.verifyPayment({
        transaction_id: gatewaySession.payment.transaction_id,
        verification_token: gatewaySession.gateway.verification_token,
        simulated_outcome: simulatedOutcome,
      }),
    onSuccess: (payment) => navigate(`/payment/result/${payment.transaction_id}`, { state: { payment } }),
    onError: (err) => pushToast(extractErrorMessage(err, 'Payment verification failed.'), 'error'),
  });

  if (isLoading) {
    return (
      <div className="container" style={{ paddingBlock: '2.5rem', maxWidth: 760 }}>
        <LoadingSkeleton height={320} />
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="container" style={{ paddingBlock: '2.5rem', maxWidth: 760 }}>
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem', maxWidth: 820 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="section-eyebrow">Booking Review &amp; Payment</span>
        <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Confirm &amp; Pay via Easypaisa</h1>
      </div>

      <div style={{ display: 'grid', gap: '1.25rem' }}>
        <CheckoutSummarySection booking={booking} />

        {booking.status !== 'confirmed' && !gatewaySession && !booking.applied_coupon_code && (
          <CheckoutCouponSection
            couponCode={couponCode}
            onCouponCodeChange={setCouponCode}
            onApply={() => applyCouponMutation.mutate()}
            pending={applyCouponMutation.isPending}
          />
        )}

        <CheckoutPaymentSection
          booking={booking}
          phone={phone}
          onPhoneChange={setPhone}
          gatewaySession={gatewaySession}
          onInitiate={() => initiateMutation.mutate()}
          initiatePending={initiateMutation.isPending}
          onVerify={(outcome) => verifyMutation.mutate(outcome)}
          verifyPending={verifyMutation.isPending}
        />
      </div>
    </div>
  );
}
