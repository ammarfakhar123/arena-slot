import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalBookingManager from '../../components/portal/PortalBookingManager';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function HostBookingsPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  if (!grounds.length) {
    return <EmptyState title="No Assigned Grounds" description="Assigned ground bookings will appear once a Ground Owner assigns you." />;
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Assigned Ground Bookings</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          View and manage upcoming and past bookings strictly for your assigned grounds.
        </p>
      </div>
      <PortalBookingManager grounds={grounds} />
    </div>
  );
}
