import { MessageSquare, Plus, Users } from 'lucide-react';

export default function ConversationSidebar({
  tab,
  onTabChange,
  threads,
  groups,
  activeThreadId,
  activeGroupId,
  currentUserId,
  onSelectThread,
  onSelectGroup,
  onOpenNewChat,
  onOpenNewGroup,
}) {
  return (
    <aside className="as-chat-sidebar">
      <div style={{ padding: '0.85rem', borderBottom: '1px solid var(--border-neutral)', display: 'grid', gap: '0.6rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'chats' ? 'btn-navy' : 'btn-outline'}`}
            style={{ flex: 1 }}
            onClick={() => onTabChange('chats')}
          >
            <MessageSquare size={14} /> Chats ({threads.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${tab === 'groups' ? 'btn-navy' : 'btn-outline'}`}
            style={{ flex: 1 }}
            onClick={() => onTabChange('groups')}
          >
            <Users size={14} /> Groups ({groups.length})
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => (tab === 'chats' ? onOpenNewChat() : onOpenNewGroup())}
        >
          <Plus size={14} /> {tab === 'chats' ? 'New Direct Message' : 'Create Group'}
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tab === 'chats' ? (
          threads.length === 0 ? (
            <p style={{ padding: '1.25rem', fontSize: '0.83rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              No direct chats yet. Click <strong>New Direct Message</strong> to message any player or owner!
            </p>
          ) : (
            threads.map((t) => {
              const selected = t.id === activeThreadId;
              const peerName = t.player === currentUserId ? t.owner_name : t.player_name;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectThread(t.id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.85rem 1rem',
                    border: 'none',
                    borderBottom: '1px solid var(--border-neutral)',
                    background: selected ? '#ffffff' : 'transparent',
                    borderLeft: selected ? '4px solid var(--brand-lime)' : '4px solid transparent',
                    cursor: 'pointer',
                    display: 'grid',
                    gap: '0.2rem',
                  }}
                >
                  <strong style={{ fontSize: '0.9rem', color: 'var(--brand-navy)' }}>{peerName}</strong>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    {t.ground_name ? `${t.ground_name} · ${t.ground_city}` : 'Direct Message'}
                  </span>
                  {t.last_message && (
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {t.last_message.message}
                    </span>
                  )}
                </button>
              );
            })
          )
        ) : groups.length === 0 ? (
          <p style={{ padding: '1.25rem', fontSize: '0.83rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            No groups yet. Click <strong>Create Group</strong> to start a team or match group!
          </p>
        ) : (
          groups.map((g) => {
            const selected = g.id === activeGroupId;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onSelectGroup(g.id)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  border: 'none',
                  borderBottom: '1px solid var(--border-neutral)',
                  background: selected ? '#ffffff' : 'transparent',
                  borderLeft: selected ? '4px solid var(--brand-lime)' : '4px solid transparent',
                  cursor: 'pointer',
                  display: 'grid',
                  gap: '0.2rem',
                }}
              >
                <strong style={{ fontSize: '0.9rem', color: 'var(--brand-navy)' }}>{g.name}</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {g.sport || 'Sports'} · {g.members_count} members
                </span>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
