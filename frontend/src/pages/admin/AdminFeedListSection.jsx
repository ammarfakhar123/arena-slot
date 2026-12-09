import { Trash2 } from 'lucide-react';
import FeedPostCard from '../../components/deals/FeedPostCard';
import EmptyState from '../../components/ui/EmptyState';

export default function AdminFeedListSection({
  feedPosts,
  currentUserId,
  onDeletePost,
  onReact,
  onComment,
}) {
  if (feedPosts.length === 0) {
    return <EmptyState title="No feed posts yet" description="Posts and reels from players and ground owners will appear here." />;
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {feedPosts.map((item) => (
        <div key={item.id} style={{ position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.35rem' }}>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDeletePost(item.id)}
            >
              <Trash2 size={14} /> Delete Post / Reel
            </button>
          </div>
          <FeedPostCard
            item={item}
            currentUserId={currentUserId}
            onReact={onReact}
            onVote={() => {}}
            onComment={onComment}
            onReshare={() => {}}
            onCopyShare={() => {}}
            onDelete={onDeletePost}
          />
        </div>
      ))}
    </div>
  );
}
