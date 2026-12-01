import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../services/arenaApi';
import { formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['admin-bookings', statusFilter],
    queryFn: () => adminApi.listBookings(statusFilter ? { status: statusFilter } : {}),
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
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
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="awaiting_payment">Awaiting Payment</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <DataTable
        columns={[
          { key: 'booking_reference', header: 'Ref', render: (r) => <strong>{r.booking_reference}</strong> },
          { key: 'ground_name', header: 'Ground' },
          { key: 'player_name', header: 'Player' },
          { key: 'slot_date', header: 'Schedule', render: (r) => `${formatDateShort(r.slot_date)} (${formatTime12h(r.start_time)}) · ${r.duration_hours || 1}h` },
          { key: 'total_amount', header: 'Total', render: (r) => <strong>{formatPKR(r.total_amount)}</strong> },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        ]}
        rows={bookings}
        emptyTitle="No bookings found"
        emptyDescription="Bookings across the platform will appear here."
      />
    </div>
  );
}
