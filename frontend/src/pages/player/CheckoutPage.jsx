import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, Tag, XCircle } from 'lucide-react';
import { bookingsApi, paymentsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';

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
    onSuccess: (payment) => {
      navigate(`/payment/result/${payment.transaction_id}`, { state: { payment } });
    },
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
        <div className="surface-card" style={{ padding: '1.4rem', display: 'grid', gap: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Booking Reference</span>
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{booking.booking_reference}</h2>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', paddingBlock: '0.75rem', borderBlock: '1px solid var(--border-neutral)' }}>
            <div>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'block' }}>Ground &amp; Location</span>
              <strong>{booking.ground_name}</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {booking.ground_area}, {booking.ground_city}
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'block' }}>Sport</span>
              <strong>{booking.sport_name}</strong>
            </div>
            <div>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'block' }}>Date &amp; Slot</span>
              <strong>{formatDateShort(booking.slot_date)}</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                {formatTime12h(booking.start_time)} – {formatTime12h(booking.end_time)}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Cancellation Policy: Eligible for cancellation up to{' '}
              <strong>{booking.cancellation_policy_hours} hours</strong> before slot start.
            </div>
            <div style={{ textAlign: 'right' }}>
              {Number(booking.discount_amount || 0) > 0 && (
                <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--success-text)', fontWeight: 700 }}>
                  Discount ({booking.applied_coupon_code}): -{formatPKR(booking.discount_amount)}
                </span>
              )}
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'block' }}>
                Total Payable (Server Validated)
              </span>
              <strong style={{ fontSize: '1.45rem', color: 'var(--brand-navy)' }}>
                {formatPKR(booking.total_amount)}
              </strong>
            </div>
          </div>
        </div>

        {booking.status !== 'confirmed' && !gatewaySession && !booking.applied_coupon_code && (
          <div className="surface-card" style={{ padding: '1.15rem 1.4rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Tag size={18} color="var(--brand-lime-active)" />
              <div>
                <strong style={{ fontSize: '0.92rem', display: 'block' }}>Have a Negotiated Discount Coupon?</strong>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Enter the coupon code issued by the Ground Owner in chat.
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="form-control"
                style={{ width: 175, textTransform: 'uppercase' }}
                placeholder="AS-XXXXXX"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-navy btn-sm"
                disabled={!couponCode.trim() || applyCouponMutation.isPending}
                onClick={() => applyCouponMutation.mutate()}
              >
                {applyCouponMutation.isPending ? 'Applying...' : 'Apply Coupon'}
              </button>
            </div>
          </div>
        )}

        {booking.status === 'confirmed' ? (
          <div className="surface-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
            <CheckCircle2 size={32} color="var(--success-text)" style={{ marginInline: 'auto', marginBottom: '0.5rem' }} />
            <h3>This booking is already confirmed</h3>
            <Link to="/player/bookings" className="btn btn-primary">
              Go to My Bookings
            </Link>
          </div>
        ) : !gatewaySession ? (
          <div className="surface-card" style={{ padding: '1.4rem', display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <CreditCard size={20} color="var(--brand-lime-active)" />
              <h3 style={{ margin: 0, fontSize: '1.08rem' }}>Easypaisa Online Payment</h3>
            </div>

            <div className="form-group" style={{ maxWidth: 340 }}>
              <label htmlFor="ep-phone" className="form-label">Easypaisa Mobile Account Number</label>
              <input
                id="ep-phone"
                type="tel"
                className="form-control"
                placeholder="03XX-XXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={initiateMutation.isPending}
                onClick={() => initiateMutation.mutate()}
              >
                {initiateMutation.isPending
                  ? 'Initiating Easypaisa Request...'
                  : `Pay ${formatPKR(booking.total_amount)} with Easypaisa`}
              </button>
              <Link to="/player/bookings" className="btn btn-outline">
                Pay Later / My Bookings
              </Link>
            </div>
          </div>
        ) : (
          <div
            className="surface-card"
            style={{
              padding: '1.4rem',
              border: '1.5px solid var(--brand-navy)',
              display: 'grid',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <strong style={{ color: 'var(--brand-navy)' }}>
                Easypaisa Transaction #{gatewaySession.payment.transaction_id}
              </strong>
              <StatusBadge status={gatewaySession.payment.status} />
            </div>

            {gatewaySession.gateway?.is_sandbox && (
              <div
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '8px',
                  background: 'var(--warning-bg)',
                  border: '1px solid var(--warning-border)',
                  color: 'var(--warning-text)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'flex-start',
                }}
              >
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>Development Payment Adapter:</strong> {gatewaySession.gateway.notice} Live
                  Easypaisa merchant credentials are required in production.
                </span>
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={verifyMutation.isPending}
                onClick={() => verifyMutation.mutate('successful')}
              >
                <ShieldCheck size={18} />
                {verifyMutation.isPending ? 'Verifying...' : 'Verify & Confirm Payment (Success)'}
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={verifyMutation.isPending}
                onClick={() => verifyMutation.mutate('failed')}
              >
                <XCircle size={17} />
                Simulate Failed Payment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
