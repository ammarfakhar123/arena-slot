import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalDealsManager from '../../components/portal/PortalDealsManager';

export default function HostDealsPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Deals &amp; Ground Updates</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Post operational updates and announcements for your assigned grounds.
        </p>
      </div>
      <PortalDealsManager grounds={grounds} />
    </div>
  );
}
