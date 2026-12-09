import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalRevenueView from '../../components/portal/PortalRevenueView';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function HostReportsPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  if (!grounds.length) {
    return <EmptyState title="No Assigned Grounds" description="Reports are scoped to grounds assigned to your Host account." />;
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Reports &amp; Earnings</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Booking totals and payout visibility scoped exclusively to your assigned grounds.
        </p>
      </div>
      <PortalRevenueView grounds={grounds} isHost />
    </div>
  );
}
