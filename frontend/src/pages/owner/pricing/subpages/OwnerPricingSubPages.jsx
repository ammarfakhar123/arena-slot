import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { pricingApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import EmptyState from '../../../../components/ui/EmptyState';
import PricingPolicyBanner from '../../../../components/owner/pricing/PricingPolicyBanner';
import PricingItemCard from '../../../../components/owner/pricing/PricingItemCard';

export function PricingPolicySubPage({ policyText }) {
  return <PricingPolicyBanner policyText={policyText} />;
}

export function PricingRulesListSubPage({ items }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [draftPrices, setDraftPrices] = useState({});

  const updateBaseMutation = useMutation({
    mutationFn: ({ groundId, sportId, basePrice }) =>
      pricingApi.updateBasePrice(groundId, sportId, basePrice),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-pricing'] });
      pushToast('Base price updated.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to update base price.'), 'error'),
  });

  if (items.length === 0) {
    return (
      <EmptyState
        title="No grounds configured"
        description="Register a ground with at least one sport to manage base pricing."
      />
    );
  }

  return (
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
  );
}
