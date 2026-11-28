import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';

export default function PaymentResultPage() {
  const { transactionId } = useParams();
  const location = useLocation();
  const payment = location.state?.payment;
  const isSuccess = payment?.status === 'successful';

  return (
    <div className="container" style={{ paddingBlock: '3.5rem', maxWidth: 620 }}>
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', display: 'grid', gap: '1rem' }}>
        {isSuccess ? (
          <CheckCircle2 size={48} color="var(--success-text)" style={{ marginInline: 'auto' }} />
        ) : (
          <XCircle size={48} color="var(--error-text)" style={{ marginInline: 'auto' }} />
        )}

        <div>
          <StatusBadge status={payment?.status || 'failed'} />
          <h1 style={{ fontSize: '1.65rem', marginTop: '0.6rem', marginBottom: '0.35rem' }}>
            {isSuccess ? 'Payment Verified & Booking Confirmed' : 'Payment Could Not Be Verified'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', margin: 0 }}>
            {isSuccess
              ? 'Your slot is now locked and visible to the ground owner and assigned host.'
              : 'Your booking has not been confirmed. You can retry payment before the reservation expires.'}
          </p>
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: '10px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-neutral)',
            display: 'grid',
            gap: '0.45rem',
            textAlign: 'left',
            fontSize: '0.88rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Transaction Reference</span>
            <strong>{transactionId}</strong>
          </div>
          {payment?.booking_reference && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Booking Reference</span>
              <strong>{payment.booking_reference}</strong>
            </div>
          )}
          {payment?.amount && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Amount</span>
              <strong>{formatPKR(payment.amount)}</strong>
            </div>
          )}
          {payment?.is_sandbox && (
            <div style={{ fontSize: '0.78rem', color: 'var(--warning-text)', marginTop: '0.25rem' }}>
              Processed via Easypaisa Development Sandbox Adapter
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {!isSuccess && payment?.booking && (
            <Link to={`/checkout/${payment.booking}`} className="btn btn-primary">
              <RotateCcw size={16} /> Retry Payment
            </Link>
          )}
          <Link to="/player/bookings" className="btn btn-primary">
            View My Bookings
          </Link>
          <Link to="/grounds" className="btn btn-outline">
            Explore Grounds
          </Link>
        </div>
      </div>
    </div>
  );
}
