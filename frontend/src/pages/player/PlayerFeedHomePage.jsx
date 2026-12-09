import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { dealsApi, followsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cropImageToBlob, extractErrorMessage, getDashboardRouteForRole } from '../../utils/format';

import StoriesBar from '../../components/deals/StoriesBar';
import FeedComposer from '../../components/deals/FeedComposer';
import FeedPostCard from '../../components/deals/FeedPostCard';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import SuspensionAppealBanner from '../../components/ui/SuspensionAppealBanner';
import FeedMobileBar from './FeedMobileBar';
import FeedLeftSidebar from './FeedLeftSidebar';
import FeedFilterTabs from './FeedFilterTabs';
import FeedRightSidebar from './FeedRightSidebar';

export default function PlayerFeedHomePage() {
  const { user, logout } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [feedFilter, setFeedFilter] = useState('all');

  const isPlayer = user?.role === 'player';
  const portalRoute = getDashboardRouteForRole(user?.role);

  const { data: groundsRes } = useQuery({
    queryKey: ['feed-ground-options', user?.role],
    queryFn: () =>
      user?.role === 'ground_owner' || user?.role === 'host'
        ? groundsApi.listMyGrounds()
        : groundsApi.searchGrounds({ page_size: 40 }),
  });
  const availableGrounds = Array.isArray(groundsRes) ? groundsRes : groundsRes?.results || [];

  const { data: followedGrounds = [] } = useQuery({
    queryKey: ['followed-grounds'],
    queryFn: followsApi.listFollowedGrounds,
    enabled: isPlayer,
  });

  const { data: feedPosts = [], isLoading: loadingFeed } = useQuery({
    queryKey: ['community-feed', feedFilter],
    queryFn: () => {
      const params = {};
      if (feedFilter === 'ground_owner') params.author_role = 'ground_owner';
      if (feedFilter === 'player') params.author_role = 'player';
      if (feedFilter === 'poll') params.post_format = 'poll';
      return dealsApi.listFeed(params);
    },
  });

  const displayedFeed =
    feedFilter === 'media'
      ? feedPosts.filter((p) => p.post_format === 'reel' || p.post_format === 'photo')
      : feedPosts;

  const createFeedMutation = useMutation({
    mutationFn: ({ payload }) => dealsApi.createFeedPost(payload),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
      pushToast('Posted to your Feed!', 'success');
    },
    onError: () => pushToast('Could not publish post.', 'error'),
  });

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, optionIndex }) => dealsApi.voteFeedPoll(id, optionIndex),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, text }) => dealsApi.commentFeedPost(id, text),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
    },
  });

  const reshareMutation = useMutation({
    mutationFn: (id) => dealsApi.shareFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post reshared to your feed!', 'success');
    },
  });

  const deleteFeedMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post deleted.', 'success');
    },
  });

  const followAuthorMutation = useMutation({
    mutationFn: (authorId) => followsApi.toggleUserFollow(authorId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      queryClient.invalidateQueries({ queryKey: ['official-profile'] });
      pushToast(res.followed ? 'Followed user!' : 'Unfollowed user.', 'success');
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Could not update follow status.'), 'error');
    },
  });

  const handleCopyShare = (item) => {
    navigator.clipboard?.writeText(`${window.location.origin}/deals`);
    pushToast(`Copied link to ${item.author_name}'s post!`, 'success');
  };

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: 'calc(100vh - 72px)', paddingBlock: '1.25rem 3.5rem' }}>
      <div className="container as-feed-layout">
        <FeedMobileBar user={user} isPlayer={isPlayer} portalRoute={portalRoute} />

        <FeedLeftSidebar
          user={user}
          isPlayer={isPlayer}
          portalRoute={portalRoute}
          onLogout={async () => {
            await logout();
            navigate('/login');
          }}
        />

        <main style={{ display: 'grid', gap: '1.15rem', minWidth: 0 }}>
          <SuspensionAppealBanner />
          <StoriesBar />

          <FeedComposer
            userRole={user?.role}
            availableGrounds={availableGrounds}
            isPending={createFeedMutation.isPending}
            onSubmitPost={(payload, onDone) => createFeedMutation.mutate({ payload, onDone })}
          />

          <FeedFilterTabs activeFilter={feedFilter} onChange={setFeedFilter} />

          {loadingFeed ? (
            <LoadingSkeleton height={240} />
          ) : displayedFeed.length === 0 ? (
            <EmptyState title="No Feed posts yet" description="Post a match invite, highlight reel, or poll above!" />
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {displayedFeed.map((item) => (
                <FeedPostCard
                  key={item.id}
                  item={item}
                  currentUserId={user?.id}
                  onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
                  onVote={(id, optionIndex) => voteMutation.mutate({ id, optionIndex })}
                  onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
                  onReshare={(id) => reshareMutation.mutate(id)}
                  onCopyShare={handleCopyShare}
                  onDelete={(id) => deleteFeedMutation.mutate(id)}
                  onFollowAuthor={(authorId) => followAuthorMutation.mutate(authorId)}
                />
              ))}
            </div>
          )}
        </main>

        <FeedRightSidebar followedGrounds={followedGrounds} />
      </div>
    </div>
  );
}
