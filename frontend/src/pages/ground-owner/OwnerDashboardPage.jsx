import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { analyticsApi, groundsApi } from '../../services/arenaApi';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import { BookingTrendChart } from '../../components/portal/PortalAnalyticsSection';
import OwnerKpiSection from './OwnerKpiSection';
import OwnerSlotActivitySection from './OwnerSlotActivitySection';
import OwnerRecentBookingsSection from './OwnerRecentBookingsSection';

export default function OwnerDashboardPage() {
  const [groundFilter, setGroundFilter] = useState('');

  const { data: myGrounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  const { data: analytics, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard-analytics', groundFilter],
    queryFn: () => analyticsApi.getDashboard(groundFilter ? { ground: groundFilter } : {}),
  });

  if (isLoading) return <LoadingSkeleton height={340} />;
  if (isError || !analytics) return <ErrorState onRetry={refetch} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Overview</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Live metrics across your registered grounds, bookings, and revenue trends.
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 230 }}
          value={groundFilter}
          onChange={(e) => setGroundFilter(e.target.value)}
          aria-label="Filter dashboard by ground"
        >
          <option value="">All Owned Grounds ({myGrounds.length})</option>
          {myGrounds.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      <OwnerKpiSection overview={analytics.overview} />
      <BookingTrendChart data={analytics.booking_trends} />
      <OwnerSlotActivitySection busySlots={analytics.busy_slots} lessBusySlots={analytics.less_busy_slots} />
      <OwnerRecentBookingsSection recentBookings={analytics.recent_bookings} />
    </div>
  );
}
