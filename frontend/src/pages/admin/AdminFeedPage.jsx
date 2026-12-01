import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { adminApi, dealsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDateShort } from '../../utils/format';
import FeedPostCard from '../../components/deals/FeedPostCard';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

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

      {stories.length > 0 && (
        <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.75rem' }}>
          <strong style={{ fontSize: '0.96rem', color: 'var(--brand-navy)' }}>Active 24h Stories ({stories.length})</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
            {stories.map((s) => (
              <div key={s.id} className="surface-card" style={{ padding: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: '0.86rem', color: 'var(--brand-navy)' }}>{s.author_name}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {s.caption || 'Media Story'} · {formatDateShort(s.created_at)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteStoryMutation.mutate(s.id)}
                  title="Delete Story"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {feedPosts.length === 0 ? (
        <EmptyState title="No feed posts yet" description="Posts and reels from players and ground owners will appear here." />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {feedPosts.map((item) => (
            <div key={item.id} style={{ position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.35rem' }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => deletePostMutation.mutate(item.id)}
                >
                  <Trash2 size={14} /> Delete Post / Reel
                </button>
              </div>
              <FeedPostCard
                item={item}
                currentUserId={user?.id}
                onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
                onVote={() => {}}
                onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
                onReshare={() => {}}
                onCopyShare={() => {}}
                onDelete={(id) => deletePostMutation.mutate(id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
