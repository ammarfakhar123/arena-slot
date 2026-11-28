import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2, UserPlus } from 'lucide-react';
import { groundsApi, hostsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';

export default function OwnerHostsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [hostId, setHostId] = useState('');
  const [groundId, setGroundId] = useState('');
  const [newHost, setNewHost] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    ground_id: '',
  });

  const { data: grounds = [] } = useQuery({ queryKey: ['owner-grounds'], queryFn: groundsApi.listMyGrounds });
  const { data: eligibleHosts = [] } = useQuery({ queryKey: ['eligible-hosts'], queryFn: () => hostsApi.listEligibleHosts() });
  const { data: assignments = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['host-assignments'],
    queryFn: hostsApi.listAssignments,
  });

  const createHostMutation = useMutation({
    mutationFn: () => hostsApi.createHostAccount({ ...newHost, ground_id: Number(newHost.ground_id) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assignments'] });
      queryClient.invalidateQueries({ queryKey: ['eligible-hosts'] });
      setNewHost({ name: '', email: '', phone: '', password: '', ground_id: '' });
      pushToast('Host account created and assigned to your ground!', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not create host account.'), 'error'),
  });

  const assignMutation = useMutation({
    mutationFn: () => hostsApi.createAssignment({ host_id: Number(hostId), ground_id: Number(groundId) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assignments'] });
      pushToast('Host assigned to ground.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not assign host.'), 'error'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, is_active }) => hostsApi.updateAssignment(id, { is_active }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assignments'] });
      pushToast('Host assignment status updated.', 'success');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => hostsApi.deleteAssignment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assignments'] });
      pushToast('Host assignment removed.', 'success');
    },
  });

  const columns = [
    { key: 'host_name', header: 'Host Name', render: (r) => <strong>{r.host_name}</strong> },
    { key: 'host_email', header: 'Email' },
    { key: 'ground_name', header: 'Assigned Ground', render: (r) => `${r.ground_name} (${r.ground_city})` },
    { key: 'is_active', header: 'Access', render: (r) => <StatusBadge status={r.is_active ? 'active' : 'suspended'} label={r.is_active ? 'Active' : 'Paused'} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => toggleMutation.mutate({ id: r.id, is_active: !r.is_active })}
          >
            {r.is_active ? 'Pause' : 'Activate'}
          </button>
          <button type="button" className="btn btn-danger btn-sm" aria-label="Remove host" onClick={() => deleteMutation.mutate(r.id)}>
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Create Host login credentials (ID &amp; Password) and assign them to manage your grounds. Hosts join free under your plan.
        </p>
      </div>

      <form
        className="surface-card"
        style={{ padding: '1.25rem', display: 'grid', gap: '0.9rem' }}
        onSubmit={(e) => {
          e.preventDefault();
          createHostMutation.mutate();
        }}
      >
        <strong style={{ fontSize: '0.98rem', color: 'var(--brand-navy)' }}>Create New Host Account</strong>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
          <div className="form-group">
            <label className="form-label">Host Name</label>
            <input type="text" required className="form-control" placeholder="e.g. Tariq Mehmood" value={newHost.name} onChange={(e) => setNewHost({ ...newHost, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Login Email</label>
            <input type="email" required className="form-control" placeholder="host@yourground.pk" value={newHost.email} onChange={(e) => setNewHost({ ...newHost, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Password (min 8 chars)</label>
            <input type="password" minLength={8} required className="form-control" placeholder="••••••••" value={newHost.password} onChange={(e) => setNewHost({ ...newHost, password: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Assign to Ground</label>
            <select required className="form-control" value={newHost.ground_id} onChange={(e) => setNewHost({ ...newHost, ground_id: e.target.value })}>
              <option value="">Choose Ground...</option>
              {grounds.map((g) => (
                <option key={g.id} value={g.id}>{g.name} ({g.city})</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-navy" disabled={createHostMutation.isPending}>
            <UserPlus size={16} /> {createHostMutation.isPending ? 'Creating...' : 'Create & Assign Host'}
          </button>
        </div>
      </form>

      <form
        className="surface-card"
        style={{ padding: '1.15rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', alignItems: 'end' }}
        onSubmit={(e) => {
          e.preventDefault();
          assignMutation.mutate();
        }}
      >
        <div className="form-group">
          <label htmlFor="ah-host" className="form-label">Select Eligible Host</label>
          <select id="ah-host" required className="form-control" value={hostId} onChange={(e) => setHostId(e.target.value)}>
            <option value="">Choose a registered Host...</option>
            {eligibleHosts.map((h) => (
              <option key={h.id} value={h.id}>{h.name} ({h.email})</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="ah-ground" className="form-label">Select Your Ground</label>
          <select id="ah-ground" required className="form-control" value={groundId} onChange={(e) => setGroundId(e.target.value)}>
            <option value="">Choose a Ground...</option>
            {grounds.map((g) => (
              <option key={g.id} value={g.id}>{g.name} ({g.city})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-primary" disabled={assignMutation.isPending}>
          <UserPlus size={16} /> Assign Host
        </button>
      </form>

      {isLoading ? (
        <LoadingSkeleton height={220} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          rows={assignments}
          emptyTitle="No hosts assigned yet"
          emptyDescription="Assign a Host above to delegate daily schedule and booking management."
        />
      )}
    </div>
  );
}
