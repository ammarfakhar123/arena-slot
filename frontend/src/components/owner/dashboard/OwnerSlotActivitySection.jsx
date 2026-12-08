import { Clock } from 'lucide-react';
import { formatTime12h } from '../../../utils/format';

export default function OwnerSlotActivitySection({ busySlots, lessBusySlots }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
      <div className="surface-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Clock size={16} color="var(--brand-lime-active)" /> Busy Time Slots
        </h3>
        {busySlots?.length ? (
          <div style={{ display: 'grid', gap: '0.45rem' }}>
            {busySlots.map((s) => (
              <div key={s.time} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', paddingBlock: '0.3rem', borderBottom: '1px solid var(--border-neutral)' }}>
                <strong>{formatTime12h(s.time)}</strong>
                <span>{s.bookings} bookings</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>No booking data yet.</p>
        )}
      </div>

      <div className="surface-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Clock size={16} color="var(--text-secondary)" /> Less Busy Time Slots
        </h3>
        {lessBusySlots?.length ? (
          <div style={{ display: 'grid', gap: '0.45rem' }}>
            {lessBusySlots.map((s) => (
              <div key={s.time} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', paddingBlock: '0.3rem', borderBottom: '1px solid var(--border-neutral)' }}>
                <strong>{formatTime12h(s.time)}</strong>
                <span>{s.bookings} bookings</span>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>No booking data yet.</p>
        )}
      </div>
    </div>
  );
}
