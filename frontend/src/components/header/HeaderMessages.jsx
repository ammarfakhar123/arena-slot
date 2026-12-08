import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Maximize2, MessageSquare, Search, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { chatApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { formatDateShort } from '../../utils/format';

export default function MessagesDropdown({ isAuthenticated, isOpen, onToggle, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'groups'

  const { data: threads = [] } = useQuery({
    queryKey: ['chat-threads'],
    queryFn: chatApi.listThreads,
    enabled: isAuthenticated,
    refetchInterval: 6000,
  });

  const { data: groups = [] } = useQuery({
    queryKey: ['community-groups'],
    queryFn: chatApi.listGroups,
    enabled: Boolean(isAuthenticated && isOpen),
  });

  const { data: people = [] } = useQuery({
    queryKey: ['chat-people-dropdown', search],
    queryFn: () => chatApi.searchPeople(search),
    enabled: Boolean(isAuthenticated && isOpen && search.trim().length > 0),
  });

  const startDirectMutation = useMutation({
    mutationFn: (recipientId) => chatApi.startThread({ recipient_id: recipientId }),
    onSuccess: (thread) => {
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
      onClose();
      navigate('/messages', { state: { threadId: thread.id } });
    },
  });

  const filteredThreads = search.trim()
    ? threads.filter((t) => {
        const peer = t.player === user?.id ? t.owner_name : t.player_name;
        return (
          peer?.toLowerCase().includes(search.toLowerCase()) ||
          t.ground_name?.toLowerCase().includes(search.toLowerCase())
        );
      })
    : threads;

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        aria-label="Messages and Groups"
        title="Messages"
        onClick={onToggle}
        style={{
          position: 'relative',
          width: 38,
          height: 38,
          borderRadius: '999px',
          border: '1px solid var(--border-neutral)',
          background: isOpen ? 'var(--brand-lime-soft)' : '#ffffff',
          color: 'var(--brand-navy)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
        }}
      >
        <MessageSquare size={17} />
        {threads.length > 0 && (
          <span
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              minWidth: 18,
              height: 18,
              borderRadius: '999px',
              background: 'var(--brand-navy)',
              color: '#ffffff',
              fontSize: '0.66rem',
              fontWeight: 800,
              display: 'grid',
              placeItems: 'center',
              paddingInline: 4,
            }}
          >
            {threads.length > 9 ? '9+' : threads.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="as-user-dropdown"
          style={{
            width: 'min(360px, 92vw)',
            right: 0,
            padding: '0.65rem',
            display: 'grid',
            gap: '0.55rem',
          }}
        >
          {/* FB-style Chats Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingInline: '0.25rem' }}>
            <strong style={{ fontSize: '1.1rem', color: 'var(--brand-navy)' }}>Chats</strong>
            <button
              type="button"
              title="Open full Messenger"
              onClick={() => {
                onClose();
                navigate('/messages');
              }}
              style={{
                border: 'none',
                background: 'var(--bg-secondary)',
                color: 'var(--brand-navy)',
                width: 30,
                height: 30,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                cursor: 'pointer',
              }}
            >
              <Maximize2 size={14} />
            </button>
          </div>

          {/* Search Messenger */}
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 11, top: 11, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ minHeight: 35, fontSize: '0.83rem', paddingLeft: '2rem', borderRadius: '999px' }}
              placeholder="Search Messenger or people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* All / Groups Tabs */}
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              className={`btn btn-sm ${filterTab === 'all' ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => setFilterTab('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`btn btn-sm ${filterTab === 'groups' ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => setFilterTab('groups')}
            >
              Groups ({groups.length})
            </button>
          </div>

          {/* Chat List */}
          <div style={{ maxHeight: 300, overflowY: 'auto', display: 'grid', gap: '0.25rem' }}>
            {filterTab === 'all' ? (
              <>
                {filteredThreads.map((t) => {
                  const peer = t.player === user?.id ? t.owner_name : t.player_name;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className="as-dropdown-item"
                      style={{ padding: '0.55rem', borderRadius: '8px', alignItems: 'center' }}
                      onClick={() => {
                        onClose();
                        navigate('/messages', { state: { threadId: t.id } });
                      }}
                    >
                      <span
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          background: 'var(--brand-navy)',
                          color: '#ffffff',
                          display: 'grid',
                          placeItems: 'center',
                          fontWeight: 800,
                          fontSize: '0.88rem',
                          flexShrink: 0,
                        }}
                      >
                        {peer?.[0]?.toUpperCase() || 'U'}
                      </span>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <strong style={{ display: 'block', fontSize: '0.86rem', color: 'var(--brand-navy)' }}>{peer}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {t.last_message?.message || t.ground_name || 'Tap to message'}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                        {formatDateShort(t.updated_at)}
                      </span>
                    </button>
                  );
                })}

                {search.trim() && people.length > 0 && (
                  <>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-secondary)', padding: '0.35rem 0.5rem 0.1rem' }}>
                      PEOPLE ON ARENASLOT
                    </div>
                    {people.slice(0, 5).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="as-dropdown-item"
                        style={{ padding: '0.45rem 0.55rem', borderRadius: '8px' }}
                        onClick={() => startDirectMutation.mutate(p.id)}
                      >
                        <span
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'var(--brand-lime)',
                            color: '#ffffff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 800,
                            fontSize: '0.8rem',
                            flexShrink: 0,
                          }}
                        >
                          {p.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <strong style={{ display: 'block', fontSize: '0.83rem', color: 'var(--brand-navy)' }}>{p.name}</strong>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                            {p.role?.replace('_', ' ')} · Message
                          </span>
                        </div>
                      </button>
                    ))}
                  </>
                )}

                {filteredThreads.length === 0 && !search.trim() && (
                  <p style={{ margin: 0, padding: '1rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    No chats yet. Search a player or owner above to start messaging!
                  </p>
                )}
              </>
            ) : groups.length === 0 ? (
              <p style={{ margin: 0, padding: '1rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                No groups yet. Open Messenger to create one!
              </p>
            ) : (
              groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="as-dropdown-item"
                  style={{ padding: '0.55rem', borderRadius: '8px' }}
                  onClick={() => {
                    onClose();
                    navigate('/messages');
                  }}
                >
                  <span
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: 'var(--brand-lime-soft)',
                      color: 'var(--brand-navy)',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Users size={16} />
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--brand-navy)' }}>{g.name}</strong>
                    <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                      {g.sport || 'Sports'} · {g.members_count} members
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/messages');
            }}
            style={{
              border: 'none',
              borderTop: '1px solid var(--border-neutral)',
              paddingTop: '0.55rem',
              background: 'transparent',
              color: 'var(--brand-navy)',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            See all in Messenger
          </button>
        </div>
      )}
    </div>
  );
}
