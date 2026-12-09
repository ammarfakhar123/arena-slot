import { Calendar, MessageSquare, ShieldCheck } from 'lucide-react';
import { formatPKR, formatTime12h } from '../../utils/format';

export default function GroundBookingSidebar({
  ground,
  startingPrice,
  activeGroundSport,
  selectedSlots,
  bookingPending,
  chatPending,
  onProceedToBooking,
  onStartChat,
}) {
  return (
    <aside className="as-sticky-booking" style={{ display: 'grid', gap: '1rem' }} aria-label="Booking summary">
      <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span style={{ width: 42, height: 42, borderRadius: '10px', background: '#ecfdf3', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
          <Calendar size={20} color="#16a34a" />
        </span>
        <div>
          <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--brand-navy)' }}>Availability</strong>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Check live slots on your convenient time</span>
        </div>
      </div>

      <div className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.25rem' }}>Book A Court</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {ground.name}, available for instant booking
          </p>
        </div>

        <div style={{ background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '10px', border: '1px solid var(--border-neutral)' }}>
          <strong style={{ fontSize: '1.4rem', color: '#16a34a', display: 'block' }}>
            {startingPrice ? formatPKR(startingPrice) : 'Select sport'}
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}> / hr</span>
          </strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {activeGroundSport ? activeGroundSport.sport_name : 'Standard hourly rate'}
          </span>
        </div>

        {selectedSlots.length > 0 ? (
          <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.86rem', padding: '0.75rem', borderRadius: '8px', background: 'var(--brand-lime-soft)', border: '1px solid var(--brand-lime-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Date</span>
              <strong>{selectedSlots[0].date}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Hours ({selectedSlots.length}/3 max)</span>
              <strong>{selectedSlots.map((s) => `${formatTime12h(s.start_time)}`).join(', ')}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.25rem', borderTop: '1px solid var(--brand-lime-border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total</span>
              <strong>
                {formatPKR(selectedSlots.reduce((acc, s) => acc + Number(s.effective_price || startingPrice || 0), 0))}
              </strong>
            </div>
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Select 1 to 3 time slots from the schedule to reserve your court.
          </p>
        )}

        <button
          type="button"
          disabled={selectedSlots.length === 0 || bookingPending}
          onClick={onProceedToBooking}
          className="btn btn-navy btn-lg"
          style={{ width: '100%' }}
        >
          <Calendar size={16} />
          {bookingPending
            ? 'Reserving Slots...'
            : selectedSlots.length > 1
              ? `Book ${selectedSlots.length} Hours`
              : 'Book Now'}
        </button>

        <button
          type="button"
          disabled={chatPending}
          onClick={onStartChat}
          className="btn btn-outline btn-sm"
          style={{ width: '100%' }}
        >
          <MessageSquare size={15} />
          {chatPending ? 'Opening Chat...' : 'Chat & Negotiate with Owner'}
        </button>

        <p style={{ margin: 0, fontSize: '0.76rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <ShieldCheck size={14} color="var(--brand-lime-active)" />
          15-minute slot hold with Easypaisa checkout.
        </p>
      </div>
    </aside>
  );
}
