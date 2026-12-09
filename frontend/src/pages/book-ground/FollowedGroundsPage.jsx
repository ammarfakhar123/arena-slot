import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingsApi, followsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';

import LoyaltyRewardBanner from './LoyaltyRewardBanner';
import FollowedGroundsGridSection from './FollowedGroundsGridSection';
import FollowedDealsFeedSection from './FollowedDealsFeedSection';

export default function FollowedGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: grounds = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['followed-grounds'],
    queryFn: followsApi.listFollowedGrounds,
  });

  const { data: myBookings = [] } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingsApi.listMyBookings(),
  });

  const { data: feed = [] } = useQuery({
    queryKey: ['followed-deals-feed'],
    queryFn: followsApi.listFollowedFeed,
  });

  const toggleMutation = useMutation({
    mutationFn: (groundId) => followsApi.toggleFollow(groundId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followed-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['followed-deals-feed'] });
      pushToast('Updated followed grounds.', 'success');
    },
  });

  const bookingsCountByGround = myBookings.reduce((acc, b) => {
    if (b.status === 'confirmed' || b.status === 'completed') {
      acc[b.ground] = (acc[b.ground] || 0) + 1;
    }
    return acc;
  }, {});

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem', display: 'grid', gap: '2.5rem' }}>
      <LoyaltyRewardBanner />

      <FollowedGroundsGridSection
        grounds={grounds}
        bookingsCountByGround={bookingsCountByGround}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        onToggleFollow={(id) => toggleMutation.mutate(id)}
        followPending={toggleMutation.isPending}
      />

      <FollowedDealsFeedSection feed={feed} />
    </div>
  );
}
