import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, ShieldCheck, Users } from 'lucide-react';
import { authApi, paymentsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import Modal from '../../components/ui/Modal';
import VerifiedBadge from '../../components/ui/VerifiedBadge';

// Plain-English badge label instead of nested ternary inside JSX
function getBadgeStatusLabel(currentBadge, tier) {
  if (currentBadge === 'blue') {
    return tier === 'blue_permanent' ? 'Permanent Blue Tick' : 'Blue Tick Active (Monthly)';
  }
  if (currentBadge === 'grey') return 'Grey Verified';
  return 'Not Verified';
}

export default function BlueTickModal({ isOpen, onClose, targetType = 'user', targetObj }) {
  const { user, updateProfile } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [phone, setPhone] = useState(user?.phone || '');
  const [gatewaySession, setGatewaySession] = useState(null);

  const followersCount = targetObj?.followers_count ?? 0;
  const currentBadge = targetObj?.verified_badge || 'none';
  const reqStatus = targetObj?.blue_tick_request_status || 'none';
  // Rule: Users or Grounds need at least 1,000 followers to apply for a free Permanent Blue Tick
  const eligibleForFree = followersCount >= 1000;
  const progressPct = Math.min(100, Math.round((followersCount / 1000) * 100));

  const applyMutation = useMutation({
    mutationFn: () =>
      authApi.applyBlueTick(targetType === 'ground' ? { ground_id: targetObj.id } : {}),
    onSuccess: (res) => {
      pushToast(res.detail || 'Permanent Blue Tick application submitted!', 'success');
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      updateProfile({}).catch(() => {});
      onClose();
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not apply for Blue Tick.'), 'error'),
  });

  const initiatePayMutation = useMutation({
    mutationFn: () =>
      authApi.purchaseBlueTick({
        ...(targetType === 'ground' ? { ground_id: targetObj.id } : {}),
        idempotency_key: `bluetick-${targetType}-${targetObj?.id}-${Date.now()}`,
        phone,
      }),
    onSuccess: (res) => setGatewaySession(res),
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start Blue Tick payment.'), 'error'),
  });

  const verifyPayMutation = useMutation({
    mutationFn: () =>
      paymentsApi.verifyPayment({
        transaction_id: gatewaySession.payment.transaction_id,
        verification_token: gatewaySession.gateway.verification_token,
        simulated_outcome: 'successful',
      }),
    onSuccess: async () => {
      pushToast('Blue Verified Tick activated for 30 days!', 'success');
      setGatewaySession(null);
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      await updateProfile({}).catch(() => {});
      onClose();
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Payment verification failed.'), 'error'),
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setGatewaySession(null);
        onClose();
      }}
      title={`Blue Tick Verification — ${targetObj?.name || ''}`}
    >
      <div style={{ display: 'grid', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.75rem 1rem',
            borderRadius: '10px',
            background: 'var(--bg-secondary)',
          }}
        >
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Current Status</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.88rem' }}>
            <VerifiedBadge badge={currentBadge} size={18} />
            {getBadgeStatusLabel(currentBadge, targetObj?.verification_tier)}
          </span>
        </div>

        {/* Option 1: Permanent Blue Tick at 1,000 Followers */}
        <div className="surface-card" style={{ padding: '1rem', display: 'grid', gap: '0.6rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--brand-navy)' }}>
              <ShieldCheck size={17} color="#1d9bf0" /> Free Permanent Blue Tick
            </strong>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#1d9bf0' }}>1,000+ Followers</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Once you reach 1,000 followers, apply for free Admin verification to unlock a permanent Blue Tick forever.
          </p>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <Users size={13} /> {followersCount} / 1,000 followers
              </span>
              <span>{progressPct}%</span>
            </div>
            <div style={{ height: 8, borderRadius: '999px', background: 'var(--bg-secondary)', overflow: 'hidden' }}>
              <div style={{ width: `${progressPct}%`, height: '100%', background: '#1d9bf0', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {reqStatus === 'pending' ? (
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0369a1' }}>
              Application submitted — awaiting Admin approval.
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={!eligibleForFree || applyMutation.isPending || targetObj?.verification_tier === 'blue_permanent'}
              onClick={() => applyMutation.mutate()}
            >
              <CheckCircle2 size={14} />
              {targetObj?.verification_tier === 'blue_permanent'
                ? 'Already Permanently Verified'
                : eligibleForFree
                  ? 'Apply for Permanent Blue Tick'
                  : `Need ${1000 - followersCount} more followers to apply`}
            </button>
          )}
        </div>

        {/* Option 2: Monthly Paid Blue Tick (PKR 100/month) */}
        <div className="surface-card" style={{ padding: '1rem', display: 'grid', gap: '0.65rem', borderColor: '#bae6fd' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--brand-navy)' }}>
              <CreditCard size={17} color="var(--brand-lime-active)" /> Instant Blue Tick Subscription
            </strong>
            <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#16a34a' }}>PKR 100 / month</span>
          </div>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Get the Blue Verified Tick immediately for 30 days via Easypaisa without waiting for 1,000 followers.
          </p>

          {!gatewaySession ? (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                type="tel"
                className="form-control"
                style={{ flex: 1, minWidth: 160 }}
                placeholder="Easypaisa mobile (03XX-XXXXXXX)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={initiatePayMutation.isPending}
                onClick={() => initiatePayMutation.mutate()}
              >
                {initiatePayMutation.isPending ? 'Starting...' : 'Buy Blue Tick (PKR 100)'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '0.55rem', padding: '0.75rem', borderRadius: '8px', background: '#f0fdf4', border: '1px solid #86efac' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                Easypaisa Ref: <strong>{gatewaySession.payment.transaction_id}</strong> · Amount: <strong>PKR 100</strong>
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={verifyPayMutation.isPending}
                onClick={() => verifyPayMutation.mutate()}
              >
                {verifyPayMutation.isPending ? 'Activating...' : 'Confirm PKR 100 Payment & Activate Blue Tick'}
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
