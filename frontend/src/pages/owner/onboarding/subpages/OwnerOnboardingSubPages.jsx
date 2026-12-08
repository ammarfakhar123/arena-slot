import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { subscriptionsApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import LoadingSkeleton from '../../../../components/ui/LoadingSkeleton';
import OnboardingWelcomeBanner from '../../../../components/owner/onboarding/OnboardingWelcomeBanner';
import OnboardingPlanCard from '../../../../components/owner/onboarding/OnboardingPlanCard';

export function OnboardingWelcomeSubPage() {
  return <OnboardingWelcomeBanner />;
}

export function OnboardingPlansSubPage() {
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
  );
}
