import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, ShieldOff } from 'lucide-react';
import { adminApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { formatDateShort } from '../../utils/format';
import DataTable from '../../components/ui/DataTable';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import AdminUsersFilterBar from './AdminUsersFilterBar';
import AdminWarnUserModal from './AdminWarnUserModal';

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

  const suspendMutation = useMutation({
    mutationFn: (id) => adminApi.toggleSuspendUser(id),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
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

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Users, Ground Owners &amp; Hosts Moderation</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Suspend or reactivate any account and send official policy warnings directly to their notification bell.
        </p>
      </div>

      <AdminUsersFilterBar
        search={search}
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
      />

      <DataTable
        columns={[
          { key: 'name', header: 'User', render: (r) => <div><strong>{r.name}</strong><div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>{r.email}</div></div> },
          { key: 'role', header: 'Role', render: (r) => <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{r.role.replace('_', ' ')}</span> },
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
