import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { subscriptionsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import OnboardingWelcomeBanner from './OnboardingWelcomeBanner';
import OnboardingPlanCard from './OnboardingPlanCard';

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
      <OnboardingWelcomeBanner />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {plans.map((plan, idx) => (
          <OnboardingPlanCard
            key={plan.code}
            plan={plan}
            isPopular={idx === 1}
            onSelect={(code) => trialMutation.mutate(code)}
            pending={trialMutation.isPending}
          />
        ))}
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
