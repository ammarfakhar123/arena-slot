import { useQuery } from '@tanstack/react-query';
import { followsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import FeedRightSidebar from '../../../../components/feed/FeedRightSidebar';

export default function FeedRightSubPage() {
  const { user } = useAuth();
  const isPlayer = user?.role === 'player';

  const { data: followedGrounds = [] } = useQuery({
    queryKey: ['followed-grounds'],
    queryFn: followsApi.listFollowedGrounds,
    enabled: isPlayer,
  });

  return <FeedRightSidebar followedGrounds={followedGrounds} />;
}
