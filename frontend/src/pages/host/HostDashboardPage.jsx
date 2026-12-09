import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { analyticsApi, groundsApi } from '../../services/arenaApi';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { BookingTrendChart } from '../../components/portal/PortalAnalyticsSection';
import HostKpiSection from './HostKpiSection';
import HostQuickLinksBar from './HostQuickLinksBar';
import HostRecentBookingsSection from './HostRecentBookingsSection';

export default function HostDashboardPage() {
  const [groundFilter, setGroundFilter] = useState('');

  const { data: assignedGrounds = [], isLoading: loadingGrounds } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  const { data: analytics, isLoading: loadingAnalytics, isError, refetch } = useQuery({
    queryKey: ['host-analytics', groundFilter],
    queryFn: () => analyticsApi.getDashboard(groundFilter ? { ground: groundFilter } : {}),
    enabled: assignedGrounds.length > 0,
  });

  if (loadingGrounds) return <LoadingSkeleton height={300} />;

  if (!assignedGrounds.length) {
    return (
      <EmptyState
        icon={Building2}
        title="No Assigned Grounds Yet"
        description="Your Host account is active, but a Ground Owner must assign at least one ground to your account before scheduling, bookings, and operational reports become available."
      />
    );
  }

  if (loadingAnalytics) return <LoadingSkeleton height={300} />;
  if (isError || !analytics) return <ErrorState onRetry={refetch} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Daily Operations Dashboard</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Manage today&apos;s bookings and slot availability for your assigned grounds.
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 230 }}
          value={groundFilter}
          onChange={(e) => setGroundFilter(e.target.value)}
        >
          <option value="">All Assigned Grounds ({assignedGrounds.length})</option>
          {assignedGrounds.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      <HostKpiSection assignedCount={assignedGrounds.length} overview={analytics.overview} />
      <HostQuickLinksBar />
      <BookingTrendChart data={analytics.booking_trends} />
      <HostRecentBookingsSection recentBookings={analytics.recent_bookings} />
    </div>
  );
}
