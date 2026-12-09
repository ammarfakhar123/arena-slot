import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Send } from 'lucide-react';
import { authApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';

export default function SuspensionAppealBanner({ profileUser }) {
  const { user: currentUser, refreshUser } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const target = profileUser || currentUser;

  const [openForm, setOpenForm] = useState(false);
  const [reason, setReason] = useState('');

  const appealMutation = useMutation({
    mutationFn: () => authApi.submitAppeal(reason),
    onSuccess: async () => {
      setReason('');
      setOpenForm(false);
      await refreshUser?.();
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      pushToast('Appeal submitted! Admin will review your request.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not submit appeal.'), 'error'),
  });

  if (!target) return null;
  const isRestricted = Boolean(target.is_suspended || target.can_post === false || target.can_chat === false);
  if (!isRestricted) return null;

  const latestAppeal = target.latest_appeal || currentUser?.latest_appeal;
  const hasPendingAppeal = latestAppeal?.status === 'pending';

  return (
    <div
      className="surface-card"
      style={{
        padding: '1rem 1.25rem',
        border: '1px solid var(--warning-border)',
        background: 'var(--warning-bg)',
        display: 'grid',
        gap: '0.7rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'flex-start' }}>
          <AlertTriangle size={20} color="#b45309" style={{ marginTop: '0.15rem', flexShrink: 0 }} />
          <div>
            <strong style={{ color: '#92400e', fontSize: '0.96rem', display: 'block' }}>
              Account Restrictions Active {target.is_suspended ? '(Suspended Mode)' : ''}
            </strong>
            <div style={{ fontSize: '0.84rem', color: '#78350f', marginTop: '0.2rem', display: 'grid', gap: '0.2rem' }}>
              <span>You can still browse ArenaSlot and submit an appeal to Admin. Active limits:</span>
              {target.is_suspended && (
                <span>
                  • <strong>Booking Limit:</strong> Maximum <strong>{target.booking_limit ?? 1}</strong> active booking(s) allowed
                  {target.suspended_reason ? ` — Reason: ${target.suspended_reason}` : ''}
                </span>
              )}
              {target.can_post === false && (
                <span>• <strong>Feed &amp; Stories:</strong> Restricted from creating posts, comments, or stories.</span>
              )}
              {target.can_chat === false && (
                <span>• <strong>Chat &amp; Groups:</strong> Restricted from sending messages or creating groups.</span>
              )}
            </div>
          </div>
        </div>

        {!hasPendingAppeal && (
          <button
            type="button"
            className="btn btn-navy btn-sm"
            onClick={() => setOpenForm((v) => !v)}
          >
            {openForm ? 'Cancel' : 'Appeal Suspension'}
          </button>
        )}
      </div>

      {latestAppeal && (
        <div style={{ fontSize: '0.8rem', padding: '0.55rem 0.75rem', borderRadius: '8px', background: 'rgba(255,255,255,0.72)', color: '#78350f' }}>
          <strong>Latest Appeal ({latestAppeal.status.toUpperCase()}):</strong> {latestAppeal.reason}
          {latestAppeal.admin_note ? ` — Admin Note: ${latestAppeal.admin_note}` : ''}
        </div>
      )}

      {openForm && !hasPendingAppeal && (
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-control"
            style={{ flex: 1, minWidth: 240 }}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why your restrictions or suspension should be lifted..."
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={appealMutation.isPending || reason.trim().length < 5}
            onClick={() => appealMutation.mutate()}
          >
            <Send size={14} /> {appealMutation.isPending ? 'Submitting...' : 'Submit Appeal'}
          </button>
        </div>
      )}
    </div>
  );
}
