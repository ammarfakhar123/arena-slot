import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, Check, CreditCard, ShieldCheck } from 'lucide-react';
import { paymentsApi, subscriptionsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort, formatPKR } from '../../utils/format';
import StatusBadge from '../ui/StatusBadge';
import DataTable from '../ui/DataTable';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import ErrorState from '../ui/ErrorState';
import Modal from '../ui/Modal';

export default function PortalSubscriptionsView() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(user?.phone || '');
  const [checkoutSession, setCheckoutSession] = useState(null);

  const { data: plans = [], isLoading: loadingPlans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: subscriptionsApi.listPlans,
  });

  const { data: subData, isLoading: loadingSubs, isError, refetch } = useQuery({
    queryKey: ['my-subscriptions'],
    queryFn: subscriptionsApi.getMySubscriptions,
  });

  const trialMutation = useMutation({
    mutationFn: (planCode) => subscriptionsApi.startTrial(planCode),
    onSuccess: (sub) => {
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      pushToast(`${sub.plan_name} activated for 30 days!`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to start free trial.'), 'error'),
  });

  const selectMutation = useMutation({
    mutationFn: (planAmount) =>
      subscriptionsApi.selectPlan({
        plan_amount: planAmount,
        idempotency_key: `sub-${user?.id}-${planAmount}-${Date.now()}`,
        phone,
      }),
    onSuccess: (res) => {
      setCheckoutSession(res);
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to initiate subscription payment.'), 'error'),
  });

  const verifyMutation = useMutation({
    mutationFn: (outcome) =>
      paymentsApi.verifyPayment({
        transaction_id: checkoutSession.payment.transaction_id,
        verification_token: checkoutSession.gateway.verification_token,
        simulated_outcome: outcome,
      }),
    onSuccess: (payment) => {
      queryClient.invalidateQueries({ queryKey: ['my-subscriptions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-analytics'] });
      setCheckoutSession(null);
      if (payment.status === 'successful') {
        pushToast('Subscription payment verified and plan activated!', 'success');
      } else {
        pushToast('Subscription payment failed. Please retry.', 'error');
      }
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Verification failed.'), 'error'),
  });

  if (loadingPlans || loadingSubs) return <LoadingSkeleton height={260} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  const activeSub = subData?.active_subscription;
  const subscriptions = subData?.subscriptions || [];
  const isFreeUnderOwner = Boolean(subData?.is_free_under_owner);
  const isHost = user?.role === 'host';

  const columns = [
    { key: 'plan_name', header: 'Plan' },
    { key: 'plan_amount', header: 'Amount', render: (r) => <strong>{formatPKR(r.plan_amount)}</strong> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'dates',
      header: 'Validity',
      render: (r) =>
        r.starts_at ? `${formatDateShort(r.starts_at)} – ${formatDateShort(r.ends_at)}` : 'Awaiting Payment',
    },
    {
      key: 'tx',
      header: 'Transaction',
      render: (r) => r.latest_payment?.transaction_id || '—',
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div
        className="surface-card"
        style={{
          padding: '1rem 1.25rem',
          borderLeft: `4px solid ${isFreeUnderOwner ? 'var(--success-text)' : 'var(--brand-lime)'}`,
          background: isFreeUnderOwner ? 'var(--success-bg)' : 'var(--brand-lime-soft)',
          color: 'var(--brand-navy)',
          fontSize: '0.88rem',
        }}
      >
        {isFreeUnderOwner ? (
          <span>
            <strong>Host Access Included (Free):</strong> You are assigned under a Ground Owner&apos;s
            facility, so your Host Portal access is covered free of charge.
          </span>
        ) : isHost ? (
          <span>
            <strong>Individual Host Plan Required:</strong> Independent hosts operating without a
            Ground Owner assignment require an active paid SaaS plan.
          </span>
        ) : (
          <span>
            <strong>Ground Owner SaaS Plan:</strong> Ground Owners require an active paid
            subscription to publish facilities, manage slots, and assign Hosts (who join free under your plan).
          </span>
        )}
      </div>

      <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
            Current Subscription Status
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginTop: '0.3rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>
              {activeSub ? `${activeSub.plan_name} (${formatPKR(activeSub.plan_amount)}/mo)` : 'No Active Subscription'}
            </h2>
            <StatusBadge status={activeSub ? activeSub.status : 'none'} />
          </div>
          {activeSub?.ends_at && (
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Active until {formatDateShort(activeSub.ends_at)}
            </p>
          )}
        </div>

        <div className="form-group" style={{ minWidth: 230 }}>
          <label htmlFor="sub-phone" className="form-label">Easypaisa Account Number</label>
          <input
            id="sub-phone"
            type="tel"
            className="form-control"
            placeholder="03XX-XXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
        {plans.map((plan) => {
          const isCurrent = activeSub && Number(activeSub.plan_amount) === Number(plan.amount);
          return (
            <div
              key={plan.code}
              className="surface-card"
              style={{
                padding: '1.4rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                borderTop: isCurrent ? '4px solid var(--brand-lime)' : '1px solid var(--border-neutral)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ fontSize: '1.05rem', color: 'var(--brand-navy)' }}>{plan.plan_name}</strong>
                {isCurrent ? (
                  <StatusBadge status="active" label="Current" />
                ) : (
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px', background: 'var(--brand-lime-soft)', color: 'var(--brand-navy)' }}>
                    1-Month Free Trial
                  </span>
                )}
              </div>
              <div>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.65rem', fontWeight: 800, color: 'var(--brand-navy)' }}>
                  {formatPKR(plan.amount)}
                </span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}> / month</span>
              </div>
              {plan.max_grounds && (
                <div style={{ background: 'var(--bg-secondary)', padding: '0.55rem 0.7rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                  <strong style={{ color: 'var(--brand-navy)', display: 'block' }}>{plan.max_grounds}</strong>
                  <span style={{ color: 'var(--text-secondary)' }}>{plan.revenue_limit}</span>
                </div>
              )}
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: 'none', display: 'grid', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)', flex: 1 }}>
                {(plan.features || []).map((f) => (
                  <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.35rem' }}>
                    <Check size={14} color="var(--brand-lime)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div style={{ display: 'grid', gap: '0.45rem' }}>
                {subscriptions.length === 0 && (
                  <button
                    type="button"
                    className="btn btn-navy"
                    disabled={trialMutation.isPending}
                    onClick={() => trialMutation.mutate(plan.code)}
                  >
                    <ShieldCheck size={16} /> Start 1-Month Free Trial
                  </button>
                )}
                <button
                  type="button"
                  className={`btn ${isCurrent ? 'btn-outline' : 'btn-primary'}`}
                  disabled={selectMutation.isPending}
                  onClick={() => selectMutation.mutate(plan.amount)}
                >
                  <CreditCard size={16} />
                  {isCurrent ? 'Renew Plan' : `Pay ${formatPKR(plan.amount)}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <h3 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Subscription Payment History</h3>
        <DataTable
          columns={columns}
          rows={subscriptions}
          emptyTitle="No subscription records yet"
          emptyDescription="Select a monthly plan above to activate your subscription."
        />
      </div>

      <Modal
        isOpen={Boolean(checkoutSession)}
        onClose={() => setCheckoutSession(null)}
        title="Complete Subscription Payment"
      >
        {checkoutSession && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ fontSize: '0.92rem' }}>
              <div>Plan: <strong>{checkoutSession.subscription.plan_name}</strong></div>
              <div>Amount: <strong>{formatPKR(checkoutSession.payment.amount)}</strong></div>
              <div>Transaction ID: <strong>{checkoutSession.payment.transaction_id}</strong></div>
            </div>
            {checkoutSession.gateway?.is_sandbox && (
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  background: 'var(--warning-bg)',
                  border: '1px solid var(--warning-border)',
                  color: 'var(--warning-text)',
                  fontSize: '0.83rem',
                  display: 'flex',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{checkoutSession.gateway.notice}</span>
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={verifyMutation.isPending}
                onClick={() => verifyMutation.mutate('successful')}
              >
                <ShieldCheck size={16} /> Verify Payment (Success)
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={verifyMutation.isPending}
                onClick={() => verifyMutation.mutate('failed')}
              >
                Simulate Failure
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
