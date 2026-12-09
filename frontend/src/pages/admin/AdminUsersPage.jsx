import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, BadgeCheck, CheckCircle2, MessageSquareOff, PenOff, ShieldOff } from 'lucide-react';
import { adminApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { formatDateShort } from '../../utils/format';
import DataTable from '../../components/ui/DataTable';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import VerifiedBadge from '../../components/ui/VerifiedBadge';
import AdminUsersFilterBar from './AdminUsersFilterBar';
import AdminWarnUserModal from './AdminWarnUserModal';

// Helper to keep verification label & color readable for beginners
function getVerificationBadgeInfo(badge) {
  if (badge === 'blue') return { label: 'Blue Tick', color: '#0284c7' };
  if (badge === 'grey') return { label: 'Grey Tick', color: '#475569' };
  return { label: 'Unverified', color: 'var(--text-secondary)' };
}

export default function AdminUsersPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [warnTarget, setWarnTarget] = useState(null);
  const [warnMessage, setWarnMessage] = useState('');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter, search],
    queryFn: () => adminApi.listUsers({ ...(roleFilter ? { role: roleFilter } : {}), ...(search ? { search } : {}) }),
  });

  const { data: pendingAppeals = [] } = useQuery({
    queryKey: ['admin-appeals', 'pending'],
    queryFn: () => adminApi.listAppeals({ status: 'pending' }),
  });

  const suspendMutation = useMutation({
    mutationFn: (id) => adminApi.toggleSuspendUser(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-appeals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast(res.detail, 'success');
    },
  });

  const restrictionsMutation = useMutation({
    mutationFn: ({ id, payload }) => adminApi.updateUserRestrictions(id, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      pushToast(res.detail, 'success');
    },
  });

  const decideAppealMutation = useMutation({
    mutationFn: ({ id, decision }) => adminApi.decideAppeal(id, { decision }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-appeals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      pushToast(res.detail, 'success');
    },
  });

  const warnMutation = useMutation({
    mutationFn: () => adminApi.warnUser(warnTarget.id, warnMessage),
    onSuccess: (res) => {
      setWarnTarget(null);
      setWarnMessage('');
      pushToast(res.detail, 'success');
    },
  });

  const verifyMutation = useMutation({
    mutationFn: ({ target_id, decision }) =>
      adminApi.decideVerification({ target_type: 'user', target_id, decision }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast(res.detail || 'Verification badge updated.', 'success');
    },
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Users, Ground Owners &amp; Hosts Moderation</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Manage booking limits, post/chat blocks, suspension appeals, and Blue/Grey verified ticks.
        </p>
      </div>

      {pendingAppeals.length > 0 && (
        <div className="surface-card" style={{ padding: '1rem 1.25rem', border: '1px solid var(--warning-border)', background: 'var(--warning-bg)', display: 'grid', gap: '0.65rem' }}>
          <strong style={{ fontSize: '0.96rem', color: '#92400e' }}>
            Pending Suspension Appeals ({pendingAppeals.length})
          </strong>
          {pendingAppeals.map((a) => (
            <div
              key={a.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                background: '#ffffff',
                padding: '0.65rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border-neutral)',
              }}
            >
              <div style={{ minWidth: 220, flex: 1 }}>
                <strong style={{ color: 'var(--brand-navy)', fontSize: '0.9rem' }}>
                  {a.user_name} ({a.user_role.replace('_', ' ')})
                </strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', marginTop: '0.15rem' }}>
                  “{a.reason}”
                </div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                  Booking Limit: {a.booking_limit} · Posts: {a.can_post ? 'On' : 'Blocked'} · Chat: {a.can_chat ? 'On' : 'Blocked'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={decideAppealMutation.isPending}
                  onClick={() => decideAppealMutation.mutate({ id: a.id, decision: 'approve' })}
                >
                  <CheckCircle2 size={13} /> Approve &amp; Restore
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={decideAppealMutation.isPending}
                  onClick={() => decideAppealMutation.mutate({ id: a.id, decision: 'reject' })}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminUsersFilterBar
        search={search}
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
      />

      <DataTable
        columns={[
          {
            key: 'name',
            header: 'User',
            render: (r) => (
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <strong>{r.name}</strong>
                  <VerifiedBadge badge={r.verified_badge} size={15} />
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {r.email} · {r.followers_count || 0} followers
                </div>
              </div>
            ),
          },
          { key: 'role', header: 'Role', render: (r) => <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{r.role.replace('_', ' ')}</span> },
          {
            key: 'verification',
            header: 'Verified Tick',
            render: (r) => {
              const badgeInfo = getVerificationBadgeInfo(r.verified_badge);
              return (
                <div style={{ fontSize: '0.76rem', display: 'grid', gap: '0.2rem' }}>
                  <span style={{ fontWeight: 700, color: badgeInfo.color }}>
                    {badgeInfo.label}
                  </span>
                  {r.blue_tick_request_status === 'pending' && (
                    <span style={{ color: '#0369a1', fontWeight: 700 }}>1k+ Request Pending</span>
                  )}
                </div>
              );
            },
          },
          {
            key: 'is_suspended',
            header: 'Access & Limits',
            render: (r) => (
              <div style={{ fontSize: '0.76rem', display: 'grid', gap: '0.25rem' }}>
                <span style={{ fontWeight: 700, color: r.is_suspended ? 'var(--error-text)' : 'var(--success-text)' }}>
                  {r.is_suspended ? `Suspended (Limit ${r.booking_limit ?? 1})` : 'Full Access'}
                </span>
                {(!r.can_post || !r.can_chat) && (
                  <span style={{ color: '#b45309', fontWeight: 600 }}>
                    {!r.can_post ? 'Posts Blocked ' : ''}
                    {!r.can_chat ? 'Chat Blocked' : ''}
                  </span>
                )}
                {r.is_suspended && (
                  <select
                    aria-label="Booking limit"
                    className="form-control"
                    style={{ padding: '0.18rem 0.35rem', fontSize: '0.75rem', width: 'auto' }}
                    value={r.booking_limit ?? 1}
                    onChange={(e) =>
                      restrictionsMutation.mutate({ id: r.id, payload: { booking_limit: Number(e.target.value) } })
                    }
                  >
                    <option value={0}>0 bookings</option>
                    <option value={1}>Max 1 booking</option>
                    <option value={2}>Max 2 bookings</option>
                    <option value={3}>Max 3 bookings</option>
                  </select>
                )}
              </div>
            ),
          },
          { key: 'created_at', header: 'Joined', render: (r) => formatDateShort(r.created_at) },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {r.verified_badge !== 'blue' && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ borderColor: '#38bdf8', color: '#0369a1' }}
                    onClick={() => verifyMutation.mutate({ target_id: r.id, decision: 'blue_permanent' })}
                  >
                    <BadgeCheck size={13} /> {r.blue_tick_request_status === 'pending' ? 'Approve Blue' : 'Grant Blue'}
                  </button>
                )}
                {r.verified_badge !== 'grey' && !r.is_official && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => verifyMutation.mutate({ target_id: r.id, decision: 'grey' })}
                  >
                    Set Grey
                  </button>
                )}
                {r.blue_tick_request_status === 'pending' && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => verifyMutation.mutate({ target_id: r.id, decision: 'reject' })}
                  >
                    Reject Req
                  </button>
                )}
                <button
                  type="button"
                  className={`btn btn-sm ${r.can_post ? 'btn-outline' : 'btn-danger'}`}
                  onClick={() => restrictionsMutation.mutate({ id: r.id, payload: { can_post: !r.can_post } })}
                >
                  <PenOff size={13} /> {r.can_post ? 'Block Posts' : 'Allow Posts'}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${r.can_chat ? 'btn-outline' : 'btn-danger'}`}
                  onClick={() => restrictionsMutation.mutate({ id: r.id, payload: { can_chat: !r.can_chat } })}
                >
                  <MessageSquareOff size={13} /> {r.can_chat ? 'Block Chat' : 'Allow Chat'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setWarnTarget(r);
                    setWarnMessage('');
                  }}
                >
                  <AlertTriangle size={13} /> Warn
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${r.is_suspended ? 'btn-primary' : 'btn-danger'}`}
                  onClick={() => suspendMutation.mutate(r.id)}
                >
                  {r.is_suspended ? <><CheckCircle2 size={13} /> Unsuspend</> : <><ShieldOff size={13} /> Suspend</>}
                </button>
              </div>
            ),
          },
        ]}
        rows={users}
        emptyTitle="No users found"
        emptyDescription="Try clearing the search or role filter."
      />

      <AdminWarnUserModal
        warnTarget={warnTarget}
        warnMessage={warnMessage}
        onMessageChange={setWarnMessage}
        onClose={() => setWarnTarget(null)}
        onSubmit={() => warnMutation.mutate()}
        pending={warnMutation.isPending}
      />
    </div>
  );
}
