import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye } from 'lucide-react';
import { bookingsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import DataTable from '../ui/DataTable';
import StatusBadge from '../ui/StatusBadge';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import ErrorState from '../ui/ErrorState';
import Modal from '../ui/Modal';
import Pagination from '../ui/Pagination';

export default function PortalBookingManager({ grounds = [] }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [groundFilter, setGroundFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [detailBooking, setDetailBooking] = useState(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['managed-bookings', groundFilter, statusFilter, dateFilter, search, page],
    queryFn: () =>
      bookingsApi.listManagedBookings({
        ...(groundFilter ? { ground: groundFilter } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(dateFilter ? { date: dateFilter } : {}),
        ...(search ? { search } : {}),
        page,
      }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => bookingsApi.cancelBooking(id, 'Cancelled by facility manager'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['managed-bookings'] });
      pushToast('Booking cancelled and slot released.', 'success');
      setDetailBooking(null);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not cancel booking.'), 'error'),
  });

  const rows = data?.results || [];
  const totalCount = data?.count || 0;

  const columns = [
    { key: 'booking_reference', header: 'Reference', render: (r) => <strong>{r.booking_reference}</strong> },
    { key: 'ground_name', header: 'Ground' },
    {
      key: 'player',
      header: 'Customer',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.player_name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{r.player_phone || r.player_email}</div>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (r) => (
        <div>
          <div>{formatDateShort(r.slot_date)}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {formatTime12h(r.start_time)} – {formatTime12h(r.end_time)}
          </div>
        </div>
      ),
    },
    { key: 'total_amount', header: 'Amount', render: (r) => <strong>{formatPKR(r.total_amount)}</strong> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Action',
      render: (r) => (
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setDetailBooking(r)}>
          <Eye size={14} /> Details
        </button>
      ),
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.15rem' }}>
      <div className="surface-card" style={{ padding: '1rem 1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
        <div className="form-group">
          <label className="form-label">Ground</label>
          <select className="form-control" value={groundFilter} onChange={(e) => { setGroundFilter(e.target.value); setPage(1); }}>
            <option value="">All Grounds</option>
            {grounds.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">All Statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="awaiting_payment">Awaiting Payment</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input type="date" className="form-control" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }} />
        </div>
        <div className="form-group">
          <label className="form-label">Search Ref / Player</label>
          <input type="text" className="form-control" placeholder="AS-... or player name" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton height={260} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            emptyTitle="No matching bookings"
            emptyDescription="Bookings for your managed grounds will appear here."
          />
          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}

      <Modal isOpen={Boolean(detailBooking)} onClose={() => setDetailBooking(null)} title={`Booking ${detailBooking?.booking_reference || ''}`}>
        {detailBooking && (
          <div style={{ display: 'grid', gap: '0.85rem', fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Status</span>
              <StatusBadge status={detailBooking.status} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Ground</span>
              <strong>{detailBooking.ground_name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Sport</span>
              <strong>{detailBooking.sport_name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Customer</span>
              <strong>{detailBooking.player_name} ({detailBooking.player_phone || detailBooking.player_email})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Schedule</span>
              <strong>{formatDateShort(detailBooking.slot_date)} ({formatTime12h(detailBooking.start_time)} – {formatTime12h(detailBooking.end_time)})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Total Amount</span>
              <strong>{formatPKR(detailBooking.total_amount)}</strong>
            </div>
            {detailBooking.latest_payment && (
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Payment ({detailBooking.latest_payment.transaction_id})</span>
                <StatusBadge status={detailBooking.latest_payment.status} />
              </div>
            )}
            {['pending', 'awaiting_payment', 'confirmed'].includes(detailBooking.status) && (
              <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={cancelMutation.isPending}
                  onClick={() => cancelMutation.mutate(detailBooking.id)}
                >
                  Cancel Booking &amp; Release Slot
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
