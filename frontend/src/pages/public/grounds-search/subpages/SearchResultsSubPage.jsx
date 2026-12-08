import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { followsApi, groundsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import SearchResultsSection from '../../../../components/grounds-search/SearchResultsSection';

export default function SearchResultsSubPage({ filters, onClearFilters, onPageChange }) {
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['grounds-search', filters],
    queryFn: () => {
      const params = { page_size: 12 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== null) params[k] = v;
      });
      return groundsApi.searchGrounds(params);
    },
  });

  const followMutation = useMutation({
    mutationFn: (groundId) => followsApi.toggleFollow(groundId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['grounds-search'] });
      pushToast(res.followed ? 'Added to followed grounds.' : 'Unfollowed ground.', 'success');
    },
    onError: () => pushToast('Sign in as a Player to follow grounds.', 'error'),
  });

  return (
    <SearchResultsSection
      grounds={data?.results || []}
      totalCount={data?.count || 0}
      page={filters.page}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
      onClearFilters={onClearFilters}
      onToggleFollow={
        isAuthenticated && user?.role === 'player'
          ? (id) => followMutation.mutate(id)
          : null
      }
      followPending={followMutation.isPending}
      onPageChange={onPageChange}
    />
  );
}
