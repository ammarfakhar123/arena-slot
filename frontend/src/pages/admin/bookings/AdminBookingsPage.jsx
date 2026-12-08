import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import { AdminBookingsHeaderSubPage, AdminBookingsTableSubPage } from './subpages/AdminBookingsSubPages';

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState('');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['admin-bookings', statusFilter],
    queryFn: () => adminApi.listBookings(statusFilter ? { status: statusFilter } : {}),
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <AdminBookingsHeaderSubPage statusFilter={statusFilter} onStatusChange={setStatusFilter} />
      <AdminBookingsTableSubPage bookings={bookings} />
    </div>
  );
}
