import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, ShieldOff } from 'lucide-react';
import { adminApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { formatDateShort } from '../../../../utils/format';
import DataTable from '../../../../components/ui/DataTable';
import AdminUsersFilterBar from '../../../../components/admin/users/AdminUsersFilterBar';
import AdminWarnUserModal from '../../../../components/admin/users/AdminWarnUserModal';

export function AdminUsersFilterSubPage({ search, onSearchChange, roleFilter, onRoleChange }) {
  return (
    <AdminUsersFilterBar
      search={search}
      onSearchChange={onSearchChange}
      roleFilter={roleFilter}
      onRoleChange={onRoleChange}
    />
  );
}

export function AdminUsersTableSubPage({ users, onWarn }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const suspendMutation = useMutation({
    mutationFn: (id) => adminApi.toggleSuspendUser(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
      pushToast(res.detail, 'success');
    },
  });

  return (
    <DataTable
      columns={[
        {
          key: 'name',
          header: 'User',
          render: (r) => (
            <div>
              <strong>{r.name}</strong>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{r.email}</div>
            </div>
          ),
        },
        {
          key: 'role',
          header: 'Role',
          render: (r) => <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{r.role.replace('_', ' ')}</span>,
        },
        { key: 'city', header: 'City', render: (r) => r.city || '—' },
        {
          key: 'is_active',
          header: 'Status',
          render: (r) => (
            <span style={{ fontWeight: 700, fontSize: '0.78rem', color: r.is_active ? 'var(--success-text)' : 'var(--error-text)' }}>
              {r.is_active ? 'Active' : 'Suspended'}
            </span>
          ),
        },
        { key: 'created_at', header: 'Joined', render: (r) => formatDateShort(r.created_at) },
        {
          key: 'actions',
          header: 'Actions',
          render: (r) => (
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onWarn(r)}>
                <AlertTriangle size={13} /> Warn
              </button>
              <button
                type="button"
                className={`btn btn-sm ${r.is_active ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => suspendMutation.mutate(r.id)}
              >
                {r.is_active ? <><ShieldOff size={13} /> Suspend</> : <><CheckCircle2 size={13} /> Activate</>}
              </button>
            </div>
          ),
        },
      ]}
      rows={users}
      emptyTitle="No users found"
      emptyDescription="Try clearing the search or role filter."
    />
  );
}

export function AdminWarnModalSubPage({ warnTarget, warnMessage, onMessageChange, onClose }) {
  const { pushToast } = useToast();

  const warnMutation = useMutation({
    mutationFn: () => adminApi.warnUser(warnTarget.id, warnMessage),
    onSuccess: (res) => {
      onClose();
      pushToast(res.detail, 'success');
    },
  });

  return (
    <AdminWarnUserModal
      warnTarget={warnTarget}
      warnMessage={warnMessage}
      onMessageChange={onMessageChange}
      onClose={onClose}
      onSubmit={() => warnMutation.mutate()}
      pending={warnMutation.isPending}
    />
  );
}
