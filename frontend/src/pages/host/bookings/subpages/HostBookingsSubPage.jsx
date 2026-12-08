import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalBookingManager from '../../../../components/portal/PortalBookingManager';
import EmptyState from '../../../../components/ui/EmptyState';
import LoadingSkeleton from '../../../../components/ui/LoadingSkeleton';

export default function HostBookingsSubPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  if (!grounds.length) {
    return (
      <EmptyState
        title="No Assigned Grounds"
        description="Assigned ground bookings will appear once a Ground Owner assigns you."
      />
    );
  }

  return <PortalBookingManager grounds={grounds} />;
}
