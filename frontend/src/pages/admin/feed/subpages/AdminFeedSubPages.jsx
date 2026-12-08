import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi, dealsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import AdminStoriesSection from '../../../../components/admin/feed/AdminStoriesSection';
import AdminFeedListSection from '../../../../components/admin/feed/AdminFeedListSection';

export function AdminStoriesSubPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: stories = [] } = useQuery({
    queryKey: ['admin-stories'],
    queryFn: dealsApi.listStories,
  });

  const deleteStoryMutation = useMutation({
    mutationFn: (id) => adminApi.deleteStory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-stories'] });
      queryClient.invalidateQueries({ queryKey: ['community-stories'] });
      pushToast('Story removed by Admin.', 'success');
    },
  });

  return <AdminStoriesSection stories={stories} onDeleteStory={(id) => deleteStoryMutation.mutate(id)} />;
}

export function AdminFeedListSubPage({ feedPosts }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const deletePostMutation = useMutation({
    mutationFn: (id) => adminApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-feed-posts'] });
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post removed by Admin.', 'success');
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

  return (
    <AdminFeedListSection
      feedPosts={feedPosts}
      currentUserId={user?.id}
      onDeletePost={(id) => deletePostMutation.mutate(id)}
      onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
      onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
    />
  );
}
