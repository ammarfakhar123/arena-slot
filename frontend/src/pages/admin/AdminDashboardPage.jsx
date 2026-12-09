import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../services/arenaApi';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import AdminOverviewKpiSection from './AdminOverviewKpiSection';
import AdminQuickActionsSection from './AdminQuickActionsSection';

export default function AdminDashboardPage() {
  const { data: ov, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: adminApi.getOverview,
  });

  if (isLoading) return <LoadingSkeleton height={300} />;
  if (isError || !ov) return <ErrorState onRetry={refetch} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Admin Control Overview</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Monitor platform users, ground approvals, bookings, community feed posts, and support queries.
        </p>
      </div>

      <AdminOverviewKpiSection overview={ov} />
      <AdminQuickActionsSection pendingGrounds={ov.pending_grounds} openSupportQueries={ov.open_support_queries} />
    </div>
  );
}
