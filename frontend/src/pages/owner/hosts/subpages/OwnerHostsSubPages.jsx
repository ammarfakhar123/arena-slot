import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hostsApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import CreateHostFormSection from '../../../../components/owner/hosts/CreateHostFormSection';
import AssignHostFormSection from '../../../../components/owner/hosts/AssignHostFormSection';
import HostAssignmentsTableSection from '../../../../components/owner/hosts/HostAssignmentsTableSection';

export function CreateHostSubPage({ grounds }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [newHost, setNewHost] = useState({ name: '', email: '', phone: '', password: '', ground_id: '' });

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

  return (
    <CreateHostFormSection
      newHost={newHost}
      setNewHost={setNewHost}
      grounds={grounds}
      onSubmit={() => createHostMutation.mutate()}
      pending={createHostMutation.isPending}
    />
  );
}

export function AssignHostSubPage({ grounds }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [hostId, setHostId] = useState('');
  const [groundId, setGroundId] = useState('');

  const { data: eligibleHosts = [] } = useQuery({ queryKey: ['eligible-hosts'], queryFn: () => hostsApi.listEligibleHosts() });

  const assignMutation = useMutation({
    mutationFn: () => hostsApi.createAssignment({ host_id: Number(hostId), ground_id: Number(groundId) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assignments'] });
      pushToast('Host assigned to ground.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not assign host.'), 'error'),
  });

  return (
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
  );
}

export function HostAssignmentsSubPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: assignments = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['host-assignments'],
    queryFn: hostsApi.listAssignments,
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
    <HostAssignmentsTableSection
      assignments={assignments}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      onToggleActive={(args) => toggleMutation.mutate(args)}
      onDelete={(id) => deleteMutation.mutate(id)}
    />
  );
}
