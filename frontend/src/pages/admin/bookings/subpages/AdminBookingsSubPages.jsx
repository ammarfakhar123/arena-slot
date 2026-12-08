import { formatDateShort, formatPKR, formatTime12h } from '../../../../utils/format';
import DataTable from '../../../../components/ui/DataTable';
import StatusBadge from '../../../../components/ui/StatusBadge';
import AdminBookingsHeader from '../../../../components/admin/bookings/AdminBookingsHeader';

export function AdminBookingsHeaderSubPage({ statusFilter, onStatusChange }) {
  return <AdminBookingsHeader statusFilter={statusFilter} onStatusChange={onStatusChange} />;
}

export function AdminBookingsTableSubPage({ bookings }) {
  return (
    <DataTable
      columns={[
        { key: 'booking_reference', header: 'Ref', render: (r) => <strong>{r.booking_reference}</strong> },
        { key: 'ground_name', header: 'Ground' },
        { key: 'player_name', header: 'Player' },
        {
          key: 'slot_date',
          header: 'Schedule',
          render: (r) => `${formatDateShort(r.slot_date)} (${formatTime12h(r.start_time)}) · ${r.duration_hours || 1}h`,
        },
        { key: 'total_amount', header: 'Total', render: (r) => <strong>{formatPKR(r.total_amount)}</strong> },
        { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
      ]}
      rows={bookings}
      emptyTitle="No bookings found"
      emptyDescription="Bookings across the platform will appear here."
    />
  );
}
