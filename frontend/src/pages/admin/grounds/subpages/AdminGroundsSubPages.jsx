import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, XCircle } from 'lucide-react';
import { adminApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import StatusBadge from '../../../../components/ui/StatusBadge';
import DataTable from '../../../../components/ui/DataTable';
import AdminRejectGroundModal from '../../../../components/admin/grounds/AdminRejectGroundModal';

export function AdminGroundsTableSubPage({ grounds, onReject }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const decideMutation = useMutation({
    mutationFn: ({ id, approval_status, rejection_reason = '' }) =>
      adminApi.decideGround(id, { approval_status, rejection_reason }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast(`Ground marked as ${res.approval_status}.`, 'success');
    },
  });

  return (
    <DataTable
      columns={[
        { key: 'name', header: 'Ground', render: (r) => <div><strong>{r.name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{r.area}, {r.city}</div></div> },
        { key: 'owner_name', header: 'Owner', render: (r) => <div><strong>{r.owner_name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{r.owner_email}</div></div> },
        { key: 'venue_type', header: 'Type', render: (r) => <span style={{ textTransform: 'capitalize' }}>{r.venue_type}</span> },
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
                <button type="button" className="btn btn-danger btn-sm" onClick={() => onReject(r)}>
                  <XCircle size={13} /> Reject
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
  );
}

export function AdminRejectGroundSubPage({ rejectTarget, rejectReason, onReasonChange, onClose }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const decideMutation = useMutation({
    mutationFn: () =>
      adminApi.decideGround(rejectTarget.id, { approval_status: 'rejected', rejection_reason: rejectReason }),
    onSuccess: (res) => {
      onClose();
      queryClient.invalidateQueries({ queryKey: ['admin-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast(`Ground marked as ${res.approval_status}.`, 'success');
    },
  });

  return (
    <AdminRejectGroundModal
      rejectTarget={rejectTarget}
      rejectReason={rejectReason}
      onReasonChange={onReasonChange}
      onClose={onClose}
      onSubmit={() => decideMutation.mutate()}
      pending={decideMutation.isPending}
    />
  );
}
