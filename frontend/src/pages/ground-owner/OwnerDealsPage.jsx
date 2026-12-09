import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalDealsManager from '../../components/portal/PortalDealsManager';

export default function OwnerDealsPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Deals &amp; Ground Updates</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Publish updates and deals to your ground profiles and followers.
        </p>
      </div>
      <PortalDealsManager grounds={grounds} />
    </div>
  );
}
