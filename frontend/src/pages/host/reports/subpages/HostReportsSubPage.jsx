import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalRevenueView from '../../../../components/portal/PortalRevenueView';
import EmptyState from '../../../../components/ui/EmptyState';
import LoadingSkeleton from '../../../../components/ui/LoadingSkeleton';

export default function HostReportsSubPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  if (!grounds.length) {
    return (
      <EmptyState
        title="No Assigned Grounds"
        description="Reports are scoped to grounds assigned to your Host account."
      />
    );
  }

  return <PortalRevenueView grounds={grounds} isHost />;
}
