import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dealsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import ProfileTabsSection from '../../../../components/profile/ProfileTabsSection';

export default function ProfileTabsSubPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('posts');

  const { data: allFeed = [] } = useQuery({
    queryKey: ['community-feed', 'profile'],
    queryFn: () => dealsApi.listFeed(),
  });

  const myAll = allFeed.filter((p) => p.author === user?.id);
  const myPosts = myAll.filter((p) => !p.reposted_from && p.post_format !== 'reel');
  const myReels = myAll.filter((p) => p.post_format === 'reel');
  const myReposts = myAll.filter((p) => Boolean(p.reposted_from));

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
      pushToast('Post reshared!', 'success');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post deleted.', 'success');
    },
  });

  const displayedList = tab === 'posts' ? myPosts : tab === 'reels' ? myReels : myReposts;

  return (
    <ProfileTabsSection
      tab={tab}
      onTabChange={setTab}
      counts={{ posts: myPosts.length, reels: myReels.length, reposts: myReposts.length }}
      displayedList={displayedList}
      currentUserId={user?.id}
      onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
      onVote={(id, optionIndex) => voteMutation.mutate({ id, optionIndex })}
      onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
      onReshare={(id) => reshareMutation.mutate(id)}
      onCopyShare={(post) => {
        navigator.clipboard?.writeText(`${window.location.origin}/deals`);
        pushToast(`Copied link to ${post.author_name}'s post!`, 'success');
      }}
      onDelete={(id) => deleteMutation.mutate(id)}
    />
  );
}
