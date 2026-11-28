import { Check, Clock, Lock, Ban } from 'lucide-react';
import { formatPKR, formatTime12h } from '../../utils/format';

export default function BookingCalendar({
  slots = [],
  selectedSlotId,
  selectedSlotIds = [],
  onSelectSlot,
  loading = false,
}) {
  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.65rem' }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 68 }} />
        ))}
      </div>
    );
  }

  if (!slots.length) {
    return (
      <div
        style={{
          padding: '1.5rem',
          borderRadius: 'var(--radius-sm)',
          border: '1px dashed var(--border-strong)',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
        }}
      >
        No time slots published for this date and sport yet. Try another date.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.9rem',
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#ecfdf3', border: '1px solid #067647' }} />
          Available
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--brand-lime)', border: '1px solid var(--brand-navy)' }} />
          Selected
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#fef3f2', border: '1px solid #b42318' }} />
          Booked / Reserved
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <span style={{ width: 12, height: 12, borderRadius: 3, background: '#f2f4f7', border: '1px solid #98a2b3' }} />
          Blocked / Past
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
          gap: '0.65rem',
        }}
      >
        {slots.map((slot) => {
          const isSelected = selectedSlotIds.length > 0
            ? selectedSlotIds.includes(slot.id)
            : slot.id === selectedSlotId;
          const isUnavailable = slot.status !== 'available' || slot.is_past;
          const isBookedOrReserved = slot.status === 'booked' || slot.status === 'reserved';

          let bg = '#ecfdf3';
          let border = '#abefc6';
          let textColor = '#067647';
          let statusLabel = 'Available';
          let Icon = Clock;

          if (isSelected) {
            bg = 'var(--brand-lime)';
            border = 'var(--brand-navy)';
            textColor = 'var(--brand-navy)';
            statusLabel = 'Selected';
            Icon = Check;
          } else if (isBookedOrReserved) {
            bg = '#fef3f2';
            border = '#fecdca';
            textColor = '#b42318';
            statusLabel = slot.status === 'reserved' ? 'Reserved' : 'Booked';
            Icon = Lock;
          } else if (slot.status === 'blocked' || slot.is_past) {
            bg = '#f2f4f7';
            border = '#d0d5dd';
            textColor = '#475467';
            statusLabel = slot.is_past ? 'Past' : 'Blocked';
            Icon = Ban;
          }

          return (
            <button
              key={slot.id}
              type="button"
              disabled={isUnavailable}
              onClick={() => onSelectSlot(slot)}
              aria-pressed={isSelected}
              style={{
                padding: '0.65rem 0.75rem',
                borderRadius: '8px',
                border: `1.5px solid ${border}`,
                background: bg,
                color: textColor,
                textAlign: 'left',
                cursor: isUnavailable ? 'not-allowed' : 'pointer',
                opacity: isUnavailable ? 0.78 : 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                transition: 'transform 120ms ease',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: '0.86rem', color: isUnavailable ? textColor : 'var(--brand-navy)' }}>
                {formatTime12h(slot.start_time)} – {formatTime12h(slot.end_time)}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.76rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                  <Icon size={12} />
                  {statusLabel}
                </span>
                <span style={{ fontWeight: 700 }}>{formatPKR(slot.effective_price)}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
