import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { pricingApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';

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

  const suggestMutation = useMutation({
    mutationFn: ({ groundId, sportId }) => pricingApi.generateSuggestion(groundId, sportId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-pricing'] });
      pushToast('AI price suggestion generated and queued for Admin review.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not generate suggestion.'), 'error'),
  });

  if (isLoading) return <LoadingSkeleton height={260} />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const items = data.items || [];

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Pricing Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Manage your ground base prices and review AI pricing suggestions.
        </p>
      </div>

      <div
        style={{
          padding: '0.85rem 1rem',
          borderRadius: '10px',
          background: 'var(--info-bg)',
          border: '1px solid var(--info-border)',
          color: 'var(--info-text)',
          fontSize: '0.86rem',
          display: 'flex',
          gap: '0.6rem',
          alignItems: 'center',
        }}
      >
        <ShieldAlert size={18} style={{ flexShrink: 0 }} />
        <span>{data.pricing_policy}</span>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No grounds configured" description="Register a ground with at least one sport to manage base pricing." />
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {items.map((item) => {
            const key = `${item.ground_id}-${item.sport_id}`;
            const currentVal = draftPrices[key] ?? item.base_price;
            const sugg = item.latest_suggestion;
            return (
              <div key={key} className="surface-card" style={{ padding: '1.2rem', display: 'grid', gap: '0.85rem' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{item.ground_name} — {item.sport_name}</h2>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      Live Marketplace Price: <strong style={{ color: 'var(--brand-navy)' }}>{formatPKR(item.live_price)}</strong>
                      {' · '}
                      Admin Approved Override: <strong>{item.approved_price ? formatPKR(item.approved_price) : 'Using Base Price'}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <input
                      type="number"
                      min="100"
                      className="form-control"
                      style={{ width: 130 }}
                      value={currentVal}
                      onChange={(e) => setDraftPrices({ ...draftPrices, [key]: e.target.value })}
                      aria-label={`Base price for ${item.ground_name} ${item.sport_name}`}
                    />
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        updateBaseMutation.mutate({
                          groundId: item.ground_id,
                          sportId: item.sport_id,
                          basePrice: currentVal,
                        })
                      }
                    >
                      Save Base Price
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        suggestMutation.mutate({
                          groundId: item.ground_id,
                          sportId: item.sport_id,
                        })
                      }
                    >
                      <Sparkles size={14} /> Request AI Suggestion
                    </button>
                  </div>
                </div>

                {sugg && (
                  <div style={{ padding: '0.75rem 0.9rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-neutral)', fontSize: '0.84rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <strong>AI Suggested Price: {formatPKR(sugg.suggested_price)}</strong>
                      <div style={{ color: 'var(--text-secondary)' }}>{sugg.reason}</div>
                    </div>
                    <StatusBadge status={sugg.admin_decision} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
