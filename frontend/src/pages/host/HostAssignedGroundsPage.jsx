import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2 } from 'lucide-react';
import { groundsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import AssignedGroundCard from './AssignedGroundCard';
import EditGroundDescModal from './EditGroundDescModal';

export default function HostAssignedGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });
  const [editing, setEditing] = useState(null);
  const [desc, setDesc] = useState('');

  const updateMutation = useMutation({
    mutationFn: () => groundsApi.updateAssignedGround(editing.id, { description: desc }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assigned-grounds'] });
      pushToast('Ground details updated.', 'success');
      setEditing(null);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to update ground.'), 'error'),
  });

  if (isLoading) return <LoadingSkeleton height={240} />;

  if (!grounds.length) {
    return (
      <EmptyState
        icon={Building2}
        title="No Assigned Grounds"
        description="Ask your Ground Owner to assign a ground to your Host account."
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Assigned Grounds</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Grounds delegated to your Host account. Ownership, pricing, and deletion remain restricted to the Ground Owner and Admin.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {grounds.map((g) => (
          <AssignedGroundCard
            key={g.id}
            ground={g}
            onEdit={(ground) => {
              setEditing(ground);
              setDesc(ground.description);
            }}
          />
        ))}
      </div>

      <EditGroundDescModal
        editing={editing}
        desc={desc}
        onDescChange={setDesc}
        onClose={() => setEditing(null)}
        onSubmit={() => updateMutation.mutate()}
        pending={updateMutation.isPending}
      />
    </div>
  );
}
