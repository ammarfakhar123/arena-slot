import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { adminApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { formatDateShort } from '../../utils/format';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import Modal from '../../components/ui/Modal';

export default function AdminSupportPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [activeTicket, setActiveTicket] = useState(null);
  const [reply, setReply] = useState('');
  const [statusVal, setStatusVal] = useState('resolved');

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['admin-support'],
    queryFn: adminApi.listSupport,
  });

  const resolveMutation = useMutation({
    mutationFn: () => adminApi.resolveSupport(activeTicket.id, { status: statusVal, admin_reply: reply }),
    onSuccess: () => {
      setActiveTicket(null);
      setReply('');
      queryClient.invalidateQueries({ queryKey: ['admin-support'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast('Support query updated and requester notified!', 'success');
    },
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Support Queries &amp; Helpdesk</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Respond to and resolve queries submitted by Ground Owners and users.
        </p>
      </div>

      <DataTable
        columns={[
          { key: 'subject', header: 'Subject', render: (r) => <div><strong>{r.subject}</strong><div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{r.description}</div></div> },
          { key: 'owner_name', header: 'Submitted By', render: (r) => r.owner_name || 'Owner' },
          { key: 'category', header: 'Category' },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          { key: 'created_at', header: 'Created', render: (r) => formatDateShort(r.created_at) },
          {
            key: 'action',
            header: 'Action',
            render: (r) => (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setActiveTicket(r);
                  setReply(r.admin_reply || '');
                  setStatusVal(r.status === 'open' ? 'resolved' : r.status);
                }}
              >
                <CheckCircle2 size={13} /> Solve / Reply
              </button>
            ),
          },
        ]}
        rows={tickets}
        emptyTitle="No support queries"
        emptyDescription="Submitted support requests will appear here."
      />

      <Modal isOpen={Boolean(activeTicket)} onClose={() => setActiveTicket(null)} title={`Resolve Query: ${activeTicket?.subject || ''}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            resolveMutation.mutate();
          }}
          style={{ display: 'grid', gap: '0.9rem' }}
        >
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '8px' }}>
            {activeTicket?.description}
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" value={statusVal} onChange={(e) => setStatusVal(e.target.value)}>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Admin Response</label>
            <textarea
              required
              rows={3}
              className="form-control"
              placeholder="Write your solution or reply..."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={resolveMutation.isPending}>
            {resolveMutation.isPending ? 'Saving...' : 'Save & Notify User'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
