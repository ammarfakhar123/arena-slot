import { useQuery } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { groundsApi } from '../../../services/arenaApi';
import EmptyState from '../../../components/ui/EmptyState';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import AssignedGroundsGridSubPage from './subpages/AssignedGroundsGridSubPage';

export default function HostAssignedGroundsPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;

  if (!grounds.length) {
    return (
      <EmptyState
        icon={Building2}
        title="No Assigned Grounds"
        description="Ask your Ground Owner to assign a ground to your Host account."
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Assigned Grounds</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Grounds delegated to your Host account. Ownership, pricing, and deletion remain restricted to the Ground Owner and Admin.
        </p>
      </div>

      <AssignedGroundsGridSubPage grounds={grounds} />
    </div>
  );
}
