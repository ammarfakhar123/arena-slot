export default function AdminBookingsHeader({ statusFilter, onStatusChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>All Platform Bookings</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Inspect bookings across every Ground Owner and Player on ArenaSlot.
        </p>
      </div>

      <select
        className="form-control"
        style={{ width: 'auto', minWidth: 180 }}
        value={statusFilter}
        onChange={(e) => onStatusChange(e.target.value)}
      >
        <option value="">All Statuses</option>
        <option value="confirmed">Confirmed</option>
        <option value="awaiting_payment">Awaiting Payment</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>
  );
}
