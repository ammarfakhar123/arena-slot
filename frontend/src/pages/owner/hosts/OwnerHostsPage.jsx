import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../services/arenaApi';
import {
  CreateHostSubPage,
  AssignHostSubPage,
  HostAssignmentsSubPage,
} from './subpages/OwnerHostsSubPages';

export default function OwnerHostsPage() {
  const { data: grounds = [] } = useQuery({ queryKey: ['owner-grounds'], queryFn: groundsApi.listMyGrounds });

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Create Host login credentials (ID &amp; Password) and assign them to manage your grounds. Hosts join free under your plan.
        </p>
      </div>

      <CreateHostSubPage grounds={grounds} />
      <AssignHostSubPage grounds={grounds} />
      <HostAssignmentsSubPage />
    </div>
  );
}
