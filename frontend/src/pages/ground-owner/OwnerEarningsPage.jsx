import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import PortalRevenueView from '../../components/portal/PortalRevenueView';

export default function OwnerEarningsPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Earnings &amp; Revenue Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Track verified booking revenue, platform commission shares, and owner payout records.
        </p>
      </div>
      <PortalRevenueView grounds={grounds} />
    </div>
  );
}
