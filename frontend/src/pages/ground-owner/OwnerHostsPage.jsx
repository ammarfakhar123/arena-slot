import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groundsApi, hostsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';

import CreateHostFormSection from './CreateHostFormSection';
import AssignHostFormSection from './AssignHostFormSection';
import HostAssignmentsTableSection from './HostAssignmentsTableSection';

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

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Create Host login credentials (ID &amp; Password) and assign them to manage your grounds. Hosts join free under your plan.
        </p>
      </div>

      <CreateHostFormSection
        newHost={newHost}
        setNewHost={setNewHost}
        grounds={grounds}
        onSubmit={() => createHostMutation.mutate()}
        pending={createHostMutation.isPending}
      />

      <AssignHostFormSection
        hostId={hostId}
        onHostChange={setHostId}
        groundId={groundId}
        onGroundChange={setGroundId}
        eligibleHosts={eligibleHosts}
        grounds={grounds}
        onSubmit={() => assignMutation.mutate()}
        pending={assignMutation.isPending}
      />

      <HostAssignmentsTableSection
        assignments={assignments}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        onToggleActive={(args) => toggleMutation.mutate(args)}
        onDelete={(id) => deleteMutation.mutate(id)}
      />
    </div>
  );
}
