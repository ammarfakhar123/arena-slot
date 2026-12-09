import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';

export default function BookingCardItem({ booking: b, onCancel, onReview }) {
  return (
    <div className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.85rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center' }}>
        <div>
          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Ref: {b.booking_reference}
          </span>
          <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.12rem' }}>
            <Link to={`/grounds/${b.ground}`}>{b.ground_name}</Link>
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <StatusBadge status={b.status} />
          {b.latest_payment && (
            <StatusBadge
              status={b.latest_payment.status}
              label={`Payment: ${b.latest_payment.status}`}
            />
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', fontSize: '0.88rem' }}>
        <div>
          <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Sport &amp; Location</span>
          <strong>{b.sport_name}</strong> · {b.ground_area}, {b.ground_city}
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Schedule</span>
          <strong>{formatDateShort(b.slot_date)}</strong> ({formatTime12h(b.start_time)} – {formatTime12h(b.end_time)})
        </div>
        <div>
          <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Amount</span>
          <strong>{formatPKR(b.total_amount)}</strong>
          {b.latest_payment?.transaction_id && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Tx: {b.latest_payment.transaction_id}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-neutral)' }}>
        {b.status === 'awaiting_payment' && (
          <Link to={`/checkout/${b.id}`} className="btn btn-primary btn-sm">
            Complete Payment
          </Link>
        )}
        {['pending', 'awaiting_payment', 'confirmed'].includes(b.status) && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(b)}
          >
            Cancel Booking
          </button>
        )}
        {b.can_review && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onReview(b)}
          >
            <Star size={14} /> Rate &amp; Review
          </button>
        )}
        <Link to={`/grounds/${b.ground}`} className="btn btn-ghost btn-sm">
          View Ground
        </Link>
      </div>
    </div>
  );
}
