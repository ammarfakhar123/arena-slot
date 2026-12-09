import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, XCircle } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';

export default function CheckoutPaymentSection({
  booking,
  phone,
  onPhoneChange,
  gatewaySession,
  onInitiate,
  initiatePending,
  onVerify,
  verifyPending,
}) {
  if (booking.status === 'confirmed') {
    return (
      <div className="surface-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
        <CheckCircle2 size={32} color="var(--success-text)" style={{ marginInline: 'auto', marginBottom: '0.5rem' }} />
        <h3>This booking is already confirmed</h3>
        <Link to="/player/bookings" className="btn btn-primary">
          Go to My Bookings
        </Link>
      </div>
    );
  }

  if (!gatewaySession) {
    return (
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
            onChange={(e) => onPhoneChange(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled={initiatePending}
            onClick={onInitiate}
          >
            {initiatePending
              ? 'Initiating Easypaisa Request...'
              : `Pay ${formatPKR(booking.total_amount)} with Easypaisa`}
          </button>
          <Link to="/player/bookings" className="btn btn-outline">
            Pay Later / My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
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
          disabled={verifyPending}
          onClick={() => onVerify('successful')}
        >
          <ShieldCheck size={18} />
          {verifyPending ? 'Verifying...' : 'Verify & Confirm Payment (Success)'}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={verifyPending}
          onClick={() => onVerify('failed')}
        >
          <XCircle size={17} />
          Simulate Failed Payment
        </button>
      </div>
    </div>
  );
}
