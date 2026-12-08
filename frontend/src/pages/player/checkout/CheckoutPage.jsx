import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bookingsApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import ErrorState from '../../../components/ui/ErrorState';

import CheckoutSummarySubPage from './subpages/CheckoutSummarySubPage';
import CheckoutCouponSubPage from './subpages/CheckoutCouponSubPage';
import CheckoutPaymentSubPage from './subpages/CheckoutPaymentSubPage';

export default function CheckoutPage() {
  const { bookingId } = useParams();
  const [gatewaySession, setGatewaySession] = useState(null);

  const { data: booking, isLoading, isError, refetch } = useQuery({
    queryKey: ['booking-detail', bookingId],
    queryFn: () => bookingsApi.getBooking(bookingId),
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
        <CheckoutSummarySubPage booking={booking} />
        <CheckoutCouponSubPage booking={booking} bookingId={bookingId} gatewaySession={gatewaySession} />
        <CheckoutPaymentSubPage
          booking={booking}
          bookingId={bookingId}
          gatewaySession={gatewaySession}
          onGatewaySession={setGatewaySession}
        />
      </div>
    </div>
  );
}
