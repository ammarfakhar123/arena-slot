import { useQuery } from '@tanstack/react-query';
import { dealsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import ProfileBannerSection from '../../../../components/profile/ProfileBannerSection';

export default function ProfileBannerSubPage({ editOpen, onToggleEdit, onAvatarChange }) {
  const { user } = useAuth();
  const { data: allFeed = [] } = useQuery({
    queryKey: ['community-feed', 'profile'],
    queryFn: () => dealsApi.listFeed(),
  });

  const myAll = allFeed.filter((p) => p.author === user?.id);
  const myPosts = myAll.filter((p) => !p.reposted_from && p.post_format !== 'reel');
  const myReels = myAll.filter((p) => p.post_format === 'reel');
  const myReposts = myAll.filter((p) => Boolean(p.reposted_from));

  return (
    <ProfileBannerSection
      user={user}
      postsCount={myPosts.length}
      reelsCount={myReels.length}
      repostsCount={myReposts.length}
      editOpen={editOpen}
      onToggleEdit={onToggleEdit}
      onAvatarChange={onAvatarChange}
    />
  );
}
