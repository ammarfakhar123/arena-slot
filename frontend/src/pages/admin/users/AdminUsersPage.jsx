import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import {
  AdminUsersFilterSubPage,
  AdminUsersTableSubPage,
  AdminWarnModalSubPage,
} from './subpages/AdminUsersSubPages';

export default function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [warnTarget, setWarnTarget] = useState(null);
  const [warnMessage, setWarnMessage] = useState('');

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter, search],
    queryFn: () => adminApi.listUsers({ ...(roleFilter ? { role: roleFilter } : {}), ...(search ? { search } : {}) }),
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

      <AdminUsersFilterSubPage
        search={search}
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleChange={setRoleFilter}
      />

      <AdminUsersTableSubPage
        users={users}
        onWarn={(r) => {
          setWarnTarget(r);
          setWarnMessage('');
        }}
      />

      <AdminWarnModalSubPage
        warnTarget={warnTarget}
        warnMessage={warnMessage}
        onMessageChange={setWarnMessage}
        onClose={() => {
          setWarnTarget(null);
          setWarnMessage('');
        }}
      />
    </div>
  );
}
