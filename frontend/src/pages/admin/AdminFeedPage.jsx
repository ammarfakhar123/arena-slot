import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, dealsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import AdminStoriesSection from './AdminStoriesSection';
import AdminFeedListSection from './AdminFeedListSection';

export default function AdminFeedPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: feedPosts = [], isLoading } = useQuery({
    queryKey: ['admin-feed-posts'],
    queryFn: () => dealsApi.listFeed(),
  });

  const { data: stories = [] } = useQuery({
    queryKey: ['admin-stories'],
    queryFn: dealsApi.listStories,
  });

  const deletePostMutation = useMutation({
    mutationFn: (id) => adminApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post removed by Admin.', 'success');
    },
  });

  const deleteStoryMutation = useMutation({
    mutationFn: (id) => adminApi.deleteStory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stories'] });
      queryClient.invalidateQueries({ queryKey: ['community-stories'] });
      pushToast('Story removed by Admin.', 'success');
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, text }) => dealsApi.commentFeedPost(id, text),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['admin-feed-posts'] });
      pushToast('Admin comment posted.', 'success');
    },
  });

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-feed-posts'] }),
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Feed, Reels &amp; Stories Moderation</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Review all community posts, reels, polls, and 24h stories. Comment on any post or delete policy-violating content.
        </p>
      </div>

      <AdminStoriesSection
        stories={stories}
        onDeleteStory={(id) => deleteStoryMutation.mutate(id)}
      />

      <AdminFeedListSection
        feedPosts={feedPosts}
        currentUserId={user?.id}
        onDeletePost={(id) => deletePostMutation.mutate(id)}
        onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
        onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
      />
    </div>
  );
}
