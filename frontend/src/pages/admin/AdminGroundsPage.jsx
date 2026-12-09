import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Check, XCircle } from 'lucide-react';
import { adminApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import VerifiedBadge from '../../components/ui/VerifiedBadge';
import DataTable from '../../components/ui/DataTable';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import AdminRejectGroundModal from './AdminRejectGroundModal';

export default function AdminGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['admin-grounds', statusFilter],
    queryFn: () => adminApi.listGrounds(statusFilter ? { approval_status: statusFilter } : {}),
  });

  const decideMutation = useMutation({
    mutationFn: ({ id, approval_status, rejection_reason = '' }) =>
      adminApi.decideGround(id, { approval_status, rejection_reason }),
    onSuccess: (res) => {
      setRejectTarget(null);
      setRejectReason('');
      queryClient.invalidateQueries({ queryKey: ['admin-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast(`Ground marked as ${res.approval_status}.`, 'success');
    },
  });

  const verifyMutation = useMutation({
    mutationFn: ({ target_id, decision }) =>
      adminApi.decideVerification({ target_type: 'ground', target_id, decision }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-grounds'] });
      pushToast(res.detail || 'Ground badge updated.', 'success');
    },
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Ground Approvals</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Approve pending sports arenas to make them live on the marketplace or reject with feedback.
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <DataTable
        columns={[
          {
            key: 'name',
            header: 'Ground',
            render: (r) => (
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <strong>{r.name}</strong>
                  <VerifiedBadge badge={r.verified_badge} size={15} />
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {r.area}, {r.city} · {r.followers_count || 0} followers
                </div>
              </div>
            ),
          },
          { key: 'owner_name', header: 'Owner', render: (r) => <div><strong>{r.owner_name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{r.owner_email}</div></div> },
          {
            key: 'verification',
            header: 'Verified Tick',
            render: (r) => (
              <div style={{ fontSize: '0.76rem', display: 'grid', gap: '0.2rem' }}>
                <span style={{ fontWeight: 700, color: r.verified_badge === 'blue' ? '#0284c7' : r.verified_badge === 'grey' ? '#475569' : 'var(--text-secondary)' }}>
                  {r.verified_badge === 'blue' ? 'Blue Tick' : r.verified_badge === 'grey' ? 'Grey Tick' : 'Unverified'}
                </span>
                {r.blue_tick_request_status === 'pending' && (
                  <span style={{ color: '#0369a1', fontWeight: 700 }}>1k+ Request Pending</span>
                )}
              </div>
            ),
          },
          { key: 'approval_status', header: 'Approval', render: (r) => <StatusBadge status={r.approval_status} /> },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {r.approval_status !== 'approved' && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => decideMutation.mutate({ id: r.id, approval_status: 'approved' })}
                  >
                    <Check size={13} /> Approve
                  </button>
                )}
                {r.approval_status !== 'rejected' && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      setRejectTarget(r);
                      setRejectReason('');
                    }}
                  >
                    <XCircle size={13} /> Reject
                  </button>
                )}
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
                {r.blue_tick_request_status === 'pending' && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => verifyMutation.mutate({ target_id: r.id, decision: 'reject' })}
                  >
                    Reject Req
                  </button>
                )}
              </div>
            ),
          },
        ]}
        rows={grounds}
        emptyTitle="No grounds match this filter"
        emptyDescription="Ground owner submissions will appear here."
      />

      <AdminRejectGroundModal
        rejectTarget={rejectTarget}
        rejectReason={rejectReason}
        onReasonChange={setRejectReason}
        onClose={() => setRejectTarget(null)}
        onSubmit={() => decideMutation.mutate({ id: rejectTarget.id, approval_status: 'rejected', rejection_reason: rejectReason })}
        pending={decideMutation.isPending}
      />
    </div>
  );
}
