import { useQuery } from '@tanstack/react-query';
import { pricingApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import ErrorState from '../../../components/ui/ErrorState';
import { PricingPolicySubPage, PricingRulesListSubPage } from './subpages/OwnerPricingSubPages';

export default function OwnerPricingPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['owner-pricing'],
    queryFn: pricingApi.getOverview,
  });

  if (isLoading) return <LoadingSkeleton height={260} />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Pricing Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Manage your ground base prices and view Admin-approved live marketplace rates.
        </p>
      </div>

      <PricingPolicySubPage policyText={data.pricing_policy} />
      <PricingRulesListSubPage items={data.items || []} />
    </div>
  );
}
