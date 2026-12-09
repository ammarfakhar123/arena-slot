import { Calendar } from 'lucide-react';
import { formatPKR, getTodayISO } from '../../utils/format';
import BookingCalendar from '../../components/booking/BookingCalendar';

export default function GroundSlotsSection({
  groundSports,
  selectedSportId,
  onSelectSport,
  selectedDate,
  onSelectDate,
  slots,
  selectedSlotIds,
  onSelectSlot,
  loadingSlots,
}) {
  return (
    <section id="booking-slots" className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '1.1rem' }}>
      <div>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Select Sport, Date &amp; Time Slot</h2>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Live slot availability synchronized with the facility schedule (PKT).
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div>
          <span className="form-label" style={{ display: 'block', marginBottom: '0.4rem' }}>Supported Sports</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
            {(groundSports || []).map((gs) => {
              const active = gs.sport === selectedSportId;
              return (
                <button
                  key={gs.id}
                  type="button"
                  onClick={() => onSelectSport(gs.sport)}
                  className={`btn btn-sm ${active ? 'btn-navy' : 'btn-outline'}`}
                >
                  {gs.sport_name} · {formatPKR(gs.effective_price)}/hr
                </button>
              );
            })}
          </div>
        </div>

        <div className="form-group" style={{ minWidth: 190 }}>
          <label htmlFor="detail-date" className="form-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Calendar size={14} /> Booking Date
          </label>
          <input
            id="detail-date"
            type="date"
            min={getTodayISO()}
            className="form-control"
            value={selectedDate}
            onChange={(e) => onSelectDate(e.target.value)}
          />
        </div>
      </div>

      <BookingCalendar
        slots={slots}
        selectedSlotIds={selectedSlotIds}
        onSelectSlot={onSelectSlot}
        loading={loadingSlots}
      />
    </section>
  );
}
