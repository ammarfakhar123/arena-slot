import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, XCircle } from 'lucide-react';
import { adminApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/ui/StatusBadge';
import DataTable from '../../components/ui/DataTable';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import Modal from '../../components/ui/Modal';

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
              </div>
            ),
          },
        ]}
        rows={grounds}
        emptyTitle="No grounds match this filter"
        emptyDescription="Ground owner submissions will appear here."
      />

      <Modal isOpen={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} title={`Reject ${rejectTarget?.name || ''}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            decideMutation.mutate({ id: rejectTarget.id, approval_status: 'rejected', rejection_reason: rejectReason });
          }}
          style={{ display: 'grid', gap: '0.9rem' }}
        >
          <div className="form-group">
            <label className="form-label">Rejection Reason (Sent to Owner)</label>
            <textarea
              required
              rows={3}
              className="form-control"
              placeholder="e.g. Please upload clear turf photos and verify address."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setRejectTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={decideMutation.isPending}>
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
