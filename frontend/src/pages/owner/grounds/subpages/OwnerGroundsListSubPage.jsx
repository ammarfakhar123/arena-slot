import { useMutation, useQueryClient } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import EmptyState from '../../../../components/ui/EmptyState';
import ErrorState from '../../../../components/ui/ErrorState';
import LoadingSkeleton from '../../../../components/ui/LoadingSkeleton';
import OwnerGroundCard from '../../../../components/owner/grounds/OwnerGroundCard';

export default function OwnerGroundsListSubPage({
  grounds,
  isLoading,
  isError,
  onRetry,
  onCreate,
  onEdit,
  onOpenPhotos,
}) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: (id) => groundsApi.submitGround(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      pushToast('Ground submitted for review.', 'success');
    },
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  if (isError) return <ErrorState onRetry={onRetry} />;
  if (grounds.length === 0) {
    return (
      <EmptyState
        title="No grounds registered yet"
        description="Add your cricket, football, futsal, badminton, or padel facility to start onboarding."
        action={
          <button type="button" className="btn btn-primary" onClick={onCreate}>
            Register Your First Ground
          </button>
        }
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {grounds.map((g) => (
        <OwnerGroundCard
          key={g.id}
          ground={g}
          onOpenPhotos={onOpenPhotos}
          onOpenEdit={onEdit}
          onSubmitReview={(id) => submitMutation.mutate(id)}
        />
      ))}
    </div>
  );
}
