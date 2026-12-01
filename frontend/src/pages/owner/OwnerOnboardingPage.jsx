import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Gift, ShieldCheck } from 'lucide-react';
import { subscriptionsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR } from '../../utils/format';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function OwnerOnboardingPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: plans = [], isLoading } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: subscriptionsApi.listPlans,
  });

  const trialMutation = useMutation({
    mutationFn: (planCode) => subscriptionsApi.startTrial(planCode),
    onSuccess: (sub) => {
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      pushToast(`${sub.plan_name} activated for 30 days!`, 'success');
      navigate('/owner/dashboard', { replace: true });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start free trial.'), 'error'),
  });

  if (isLoading) return <LoadingSkeleton height={340} />;

  return (
    <div style={{ display: 'grid', gap: '1.75rem', maxWidth: 1080, marginInline: 'auto' }}>
      <div
        className="surface-card"
        style={{
          padding: '1.75rem 2rem',
          background: 'linear-gradient(135deg, #010120 0%, #0d1642 100%)',
          color: '#ffffff',
          display: 'grid',
          gap: '0.65rem',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'rgba(137, 198, 1, 0.2)',
            color: 'var(--brand-lime)',
            padding: '0.28rem 0.7rem',
            borderRadius: '999px',
            fontSize: '0.78rem',
            fontWeight: 700,
            width: 'fit-content',
          }}
        >
          <ShieldCheck size={14} /> WELCOME TO ARENASLOT SAAS
        </span>
        <h1 style={{ margin: 0, fontSize: '1.75rem', color: '#ffffff' }}>
          Choose Your Ground Owner SaaS Plan — Start With a 1-Month Free Trial
        </h1>
        <p style={{ margin: 0, fontSize: '0.94rem', color: '#cbd5e1', lineHeight: 1.55 }}>
          Every new Ground Owner gets a <strong>full 30-day Free Trial</strong> on any tier. After your 1-month trial,
          billing applies based on your arenas count and monthly revenue tier.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {plans.map((plan, idx) => {
          const isPopular = idx === 1;
          return (
            <div
              key={plan.code}
              className="surface-card"
              style={{
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
                border: isPopular ? '2px solid var(--brand-lime)' : undefined,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span className="section-eyebrow" style={{ margin: 0 }}>{plan.plan_name}</span>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '0.2rem 0.55rem',
                    borderRadius: '999px',
                    background: 'var(--brand-lime-soft)',
                    color: 'var(--brand-navy)',
                  }}
                >
                  <Gift size={11} style={{ marginRight: 3, verticalAlign: '-1px' }} />
                  1-Month Free Trial
                </span>
              </div>

              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand-navy)' }}>
                {formatPKR(plan.amount)}
                <span style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--text-secondary)' }}> / month after trial</span>
              </div>

              <div
                style={{
                  background: 'var(--bg-secondary)',
                  padding: '0.65rem 0.8rem',
                  borderRadius: '8px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--brand-navy)',
                }}
              >
                <div>{plan.max_grounds}</div>
                <div style={{ fontWeight: 500, color: 'var(--text-secondary)', marginTop: 2 }}>{plan.revenue_limit}</div>
              </div>

              <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'grid', gap: '0.45rem', fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1 }}>
                {(plan.features || []).map((f) => (
                  <li key={f} style={{ listStyle: 'none', display: 'flex', alignItems: 'flex-start', gap: '0.4rem', marginLeft: '-1.1rem' }}>
                    <Check size={15} color="var(--brand-lime)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`btn ${isPopular ? 'btn-primary' : 'btn-navy'}`}
                disabled={trialMutation.isPending}
                onClick={() => trialMutation.mutate(plan.code)}
              >
                <ShieldCheck size={16} />
                {trialMutation.isPending ? 'Activating Trial...' : 'Start 1-Month Free Trial'}
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          You can also upgrade or pay via Easypaisa anytime from the Subscriptions page.
        </span>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => navigate('/owner/dashboard')}>
          Skip to Owner Dashboard <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
