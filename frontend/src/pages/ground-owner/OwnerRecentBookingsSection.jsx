import { formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';

export default function OwnerRecentBookingsSection({ recentBookings }) {
  return (
    <div>
      <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Recent Booking Activity</h3>
      <DataTable
        columns={[
          { key: 'booking_reference', header: 'Reference', render: (r) => <strong>{r.booking_reference}</strong> },
          { key: 'ground_name', header: 'Ground' },
          { key: 'player_name', header: 'Player' },
          { key: 'slot_date', header: 'Date & Time', render: (r) => `${formatDateShort(r.slot_date)} (${formatTime12h(r.start_time)})` },
          { key: 'total_amount', header: 'Amount', render: (r) => formatPKR(r.total_amount) },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        rows={recentBookings}
        emptyTitle="No recent bookings"
        emptyDescription="Bookings for your grounds will show here in real time."
      />
    </div>
  );
}
