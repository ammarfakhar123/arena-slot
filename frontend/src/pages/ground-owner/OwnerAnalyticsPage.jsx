import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '../../services/arenaApi';
import { BookingTrendChart } from '../../components/portal/PortalAnalyticsSection';
import AnalyticsTablesSection from '../../components/portal/analytics/AnalyticsTablesSection';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function OwnerAnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['dashboard-analytics', 'all'],
    queryFn: () => analyticsApi.getDashboard(),
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Analytics &amp; Performance</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Historical booking observations, ground utilization, and sport performance.
        </p>
      </div>

      <BookingTrendChart data={analytics?.booking_trends || []} />

      <AnalyticsTablesSection
        groundPerformance={analytics?.ground_performance}
        sportPerformance={analytics?.sport_performance}
      />
    </div>
  );
}
