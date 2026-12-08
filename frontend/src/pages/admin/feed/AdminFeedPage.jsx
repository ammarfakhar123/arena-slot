import { useQuery } from '@tanstack/react-query';
import { dealsApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import { AdminStoriesSubPage, AdminFeedListSubPage } from './subpages/AdminFeedSubPages';

export default function AdminFeedPage() {
  const { data: feedPosts = [], isLoading } = useQuery({
    queryKey: ['admin-feed-posts'],
    queryFn: () => dealsApi.listFeed(),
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

      <AdminStoriesSubPage />
      <AdminFeedListSubPage feedPosts={feedPosts} />
    </div>
  );
}
