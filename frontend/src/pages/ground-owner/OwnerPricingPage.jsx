import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { pricingApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import PricingPolicyBanner from './PricingPolicyBanner';
import PricingItemCard from './PricingItemCard';

export default function OwnerPricingPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [draftPrices, setDraftPrices] = useState({});

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['owner-pricing'],
    queryFn: pricingApi.getOverview,
  });

  const updateBaseMutation = useMutation({
    mutationFn: ({ groundId, sportId, basePrice }) =>
      pricingApi.updateBasePrice(groundId, sportId, basePrice),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-pricing'] });
      pushToast('Base price updated.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to update base price.'), 'error'),
  });

  if (isLoading) return <LoadingSkeleton height={260} />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const items = data.items || [];

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Pricing Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Manage your ground base prices and view Admin-approved live marketplace rates.
        </p>
      </div>

      <PricingPolicyBanner policyText={data.pricing_policy} />

      {items.length === 0 ? (
        <EmptyState title="No grounds configured" description="Register a ground with at least one sport to manage base pricing." />
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {items.map((item) => {
            const key = `${item.ground_id}-${item.sport_id}`;
            const currentVal = draftPrices[key] ?? item.base_price;
            return (
              <PricingItemCard
                key={key}
                item={item}
                value={currentVal}
                onChange={(val) => setDraftPrices({ ...draftPrices, [key]: val })}
                onSave={() =>
                  updateBaseMutation.mutate({
                    groundId: item.ground_id,
                    sportId: item.sport_id,
                    basePrice: currentVal,
                  })
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
