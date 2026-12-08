import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2 } from 'lucide-react';
import { adminApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { formatDateShort } from '../../../../utils/format';
import DataTable from '../../../../components/ui/DataTable';
import StatusBadge from '../../../../components/ui/StatusBadge';
import AdminSupportReplyModal from '../../../../components/admin/support/AdminSupportReplyModal';

export function AdminSupportTableSubPage({ tickets, onSelectTicket }) {
  return (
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
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onSelectTicket(r)}>
              <CheckCircle2 size={13} /> Solve / Reply
            </button>
          ),
        },
      ]}
      rows={tickets}
      emptyTitle="No support queries"
      emptyDescription="Submitted support requests will appear here."
    />
  );
}

export function AdminSupportReplySubPage({
  activeTicket,
  statusVal,
  onStatusChange,
  reply,
  onReplyChange,
  onClose,
}) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const resolveMutation = useMutation({
    mutationFn: () => adminApi.resolveSupport(activeTicket.id, { status: statusVal, admin_reply: reply }),
    onSuccess: () => {
      onClose();
      queryClient.invalidateQueries({ queryKey: ['admin-support'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast('Support query updated and requester notified!', 'success');
    },
  });

  return (
    <AdminSupportReplyModal
      activeTicket={activeTicket}
      statusVal={statusVal}
      onStatusChange={onStatusChange}
      reply={reply}
      onReplyChange={onReplyChange}
      onClose={onClose}
      onSubmit={() => resolveMutation.mutate()}
      pending={resolveMutation.isPending}
    />
  );
}
