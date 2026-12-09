import { Film, Grid, MessageSquare, Repeat2 } from 'lucide-react';
import FeedPostCard from '../../components/deals/FeedPostCard';
import ChatInboxView from '../../components/chat/ChatInboxView';
import EmptyState from '../../components/ui/EmptyState';

export default function ProfileTabsSection({
  tab,
  onTabChange,
  counts,
  displayedList,
  currentUserId,
  onReact,
  onVote,
  onComment,
  onReshare,
  onCopyShare,
  onDelete,
  onFollowAuthor,
}) {
  const tabs = [
    { key: 'posts', label: `Posts (${counts.posts})`, icon: Grid },
    { key: 'reels', label: `Reels (${counts.reels})`, icon: Film },
    { key: 'reposts', label: `Reposts (${counts.reposts})`, icon: Repeat2 },
    { key: 'messages', label: 'Messages & Groups', icon: MessageSquare },
  ];

  return (
    <>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-neutral)', paddingBottom: '0.75rem' }}>
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              className={`btn btn-sm ${tab === t.key ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => onTabChange(t.key)}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'messages' ? (
        <ChatInboxView />
      ) : displayedList.length === 0 ? (
        <EmptyState
          title={`No ${tab} yet`}
          description="Share posts, reels, or reshare highlights from your Feed Home."
        />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {displayedList.map((item) => (
            <FeedPostCard
              key={item.id}
              item={item}
              currentUserId={currentUserId}
              onReact={onReact}
              onVote={onVote}
              onComment={onComment}
              onReshare={onReshare}
              onCopyShare={onCopyShare}
              onDelete={onDelete}
              onFollowAuthor={onFollowAuthor}
            />
          ))}
        </div>
      )}
    </>
  );
}
