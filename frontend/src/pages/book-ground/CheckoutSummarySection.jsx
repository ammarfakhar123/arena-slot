import { formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';

export default function CheckoutSummarySection({ booking }) {
  return (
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
  );
}
