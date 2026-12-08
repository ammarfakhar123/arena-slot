import { useQuery } from '@tanstack/react-query';
import { followsApi } from '../../../../services/arenaApi';
import FollowedDealsFeedSection from '../../../../components/followed/FollowedDealsFeedSection';

export default function FollowedDealsFeedSubPage() {
  const { data: feed = [] } = useQuery({
    queryKey: ['followed-deals-feed'],
    queryFn: followsApi.listFollowedFeed,
  });

  return <FollowedDealsFeedSection feed={feed} />;
}
