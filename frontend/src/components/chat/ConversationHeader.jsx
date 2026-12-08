import { Tag } from 'lucide-react';

export default function ConversationHeader({
  tab,
  activeThread,
  activeGroup,
  currentUserId,
  isOwner,
  onOpenCouponModal,
  onToggleJoinGroup,
}) {
  return (
    <div style={{ padding: '0.9rem 1.25rem', borderBottom: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
      <div>
        <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>
          {tab === 'chats'
            ? activeThread.player === currentUserId
              ? activeThread.owner_name
              : activeThread.player_name
            : activeGroup.name}
        </strong>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
          {tab === 'chats'
            ? activeThread.ground_name || 'Direct Message'
            : `${activeGroup.sport || 'Community'} · ${activeGroup.members_count} members`}
        </div>
      </div>

      {tab === 'chats' && isOwner && activeThread.ground && (
        <button type="button" className="btn btn-primary btn-sm" onClick={onOpenCouponModal}>
          <Tag size={14} /> Issue Coupon
        </button>
      )}
      {tab === 'groups' && (
        <button
          type="button"
          className={`btn btn-sm ${activeGroup.is_member ? 'btn-outline' : 'btn-primary'}`}
          onClick={() => onToggleJoinGroup(activeGroup.id)}
        >
          {activeGroup.is_member ? 'Leave Group' : 'Join Group'}
        </button>
      )}
    </div>
  );
}
