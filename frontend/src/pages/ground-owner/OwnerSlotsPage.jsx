import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalSlotManager from '../../components/portal/PortalSlotManager';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function OwnerSlotsPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Slot &amp; Availability Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Create, open, block, or bulk-generate time slots across your grounds.
        </p>
      </div>
      <PortalSlotManager grounds={grounds} />
    </div>
  );
}
