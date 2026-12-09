import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalSlotManager from '../../components/portal/PortalSlotManager';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function HostSlotsPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Slot Schedule</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Open, block, or add slots for your assigned grounds. Changes reflect immediately on the player marketplace.
        </p>
      </div>
      <PortalSlotManager grounds={grounds} isHost />
    </div>
  );
}
