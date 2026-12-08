import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import AssignedGroundCard from '../../../../components/host/AssignedGroundCard';
import EditGroundDescModal from '../../../../components/host/EditGroundDescModal';

export default function AssignedGroundsGridSubPage({ grounds }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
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

  return (
    <>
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
    </>
  );
}
