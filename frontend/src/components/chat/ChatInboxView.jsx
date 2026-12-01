import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, MessageSquare, Plus, Search, Send, Tag, Users } from 'lucide-react';
import { chatApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort } from '../../utils/format';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import Modal from '../ui/Modal';

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '😂', '🙌', '⚽'];

export default function ChatInboxView({ initialThreadId = null }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('chats'); // 'chats' | 'groups'
  const [activeThreadId, setActiveThreadId] = useState(initialThreadId);
  const [activeGroupId, setActiveGroupId] = useState(null);
  const [draft, setDraft] = useState('');
  const [searchPeople, setSearchPeople] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const [groupForm, setGroupForm] = useState({ name: '', sport: 'Futsal', description: '' });

  const [couponOpen, setCouponOpen] = useState(false);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('15');
  const [couponNote, setCouponNote] = useState('');

  const bottomRef = useRef(null);
  const isOwner = user?.role === 'ground_owner';

  const { data: threads = [], isLoading: loadingThreads } = useQuery({
    queryKey: ['chat-threads'],
    queryFn: chatApi.listThreads,
    refetchInterval: 5000,
  });

  const { data: groups = [], isLoading: loadingGroups } = useQuery({
    queryKey: ['community-groups'],
    queryFn: chatApi.listGroups,
    refetchInterval: 8000,
  });

  const { data: people = [] } = useQuery({
    queryKey: ['chat-people', searchPeople],
    queryFn: () => chatApi.searchPeople(searchPeople),
    enabled: newChatOpen,
  });

  useEffect(() => {
    if (initialThreadId) {
      setTab('chats');
      setActiveThreadId(initialThreadId);
    }
  }, [initialThreadId]);

  useEffect(() => {
    if (!activeThreadId && threads.length > 0) setActiveThreadId(threads[0].id);
  }, [threads, activeThreadId]);

  useEffect(() => {
    if (!activeGroupId && groups.length > 0) setActiveGroupId(groups[0].id);
  }, [groups, activeGroupId]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;
  const activeGroup = groups.find((g) => g.id === activeGroupId) || null;

  const { data: messages = [] } = useQuery({
    queryKey: ['chat-messages', activeThreadId],
    queryFn: () => chatApi.listMessages(activeThreadId),
    enabled: Boolean(tab === 'chats' && activeThreadId),
    refetchInterval: 4000,
  });

  const { data: groupMessages = [] } = useQuery({
    queryKey: ['group-messages', activeGroupId],
    queryFn: () => chatApi.listGroupMessages(activeGroupId),
    enabled: Boolean(tab === 'groups' && activeGroupId),
    refetchInterval: 4000,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, groupMessages.length, tab]);

  const sendMutation = useMutation({
    mutationFn: (text) =>
      tab === 'chats'
        ? chatApi.sendMessage(activeThreadId, text)
        : chatApi.sendGroupMessage(activeGroupId, text),
    onSuccess: () => {
      setDraft('');
      if (tab === 'chats') {
        queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
        queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
      } else {
        queryClient.invalidateQueries({ queryKey: ['group-messages', activeGroupId] });
      }
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not send message.'), 'error'),
  });

  const startDirectMutation = useMutation({
    mutationFn: (recipientId) => chatApi.startThread({ recipient_id: recipientId }),
    onSuccess: (thread) => {
      setNewChatOpen(false);
      setTab('chats');
      setActiveThreadId(thread.id);
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start chat.'), 'error'),
  });

  const createGroupMutation = useMutation({
    mutationFn: () => chatApi.createGroup(groupForm),
    onSuccess: (grp) => {
      setNewGroupOpen(false);
      setGroupForm({ name: '', sport: 'Futsal', description: '' });
      setTab('groups');
      setActiveGroupId(grp.id);
      queryClient.invalidateQueries({ queryKey: ['community-groups'] });
      pushToast(`Group "${grp.name}" created!`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not create group.'), 'error'),
  });

  const joinGroupMutation = useMutation({
    mutationFn: (id) => chatApi.toggleJoinGroup(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-groups'] }),
  });

  const issueCouponMutation = useMutation({
    mutationFn: () =>
      chatApi.issueCoupon(activeThreadId, {
        discount_type: discountType,
        discount_value: discountValue,
        note: couponNote,
      }),
    onSuccess: (res) => {
      setCouponOpen(false);
      setCouponNote('');
      queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
      pushToast(`Coupon ${res.coupon.code} sent!`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not issue coupon.'), 'error'),
  });

  const handleCopyCode = (code) => {
    navigator.clipboard?.writeText(code);
    pushToast(`Copied coupon code ${code}`, 'success');
  };

  if (loadingThreads || loadingGroups) return <LoadingSkeleton height={360} />;

  const activeItems = tab === 'chats' ? messages : groupMessages;

  return (
    <div className="surface-card as-chat-shell">
      {/* Left Sidebar: Direct Chats & Groups */}
      <aside className="as-chat-sidebar">
        <div style={{ padding: '0.85rem', borderBottom: '1px solid var(--border-neutral)', display: 'grid', gap: '0.6rem' }}>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button
              type="button"
              className={`btn btn-sm ${tab === 'chats' ? 'btn-navy' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => setTab('chats')}
            >
              <MessageSquare size={14} /> Chats ({threads.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${tab === 'groups' ? 'btn-navy' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => setTab('groups')}
            >
              <Users size={14} /> Groups ({groups.length})
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => (tab === 'chats' ? setNewChatOpen(true) : setNewGroupOpen(true))}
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
                const peerName = t.player === user?.id ? t.owner_name : t.player_name;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveThreadId(t.id)}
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
                  onClick={() => setActiveGroupId(g.id)}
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

      {/* Right Panel: Conversation */}
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: 540 }}>
        {(tab === 'chats' && activeThread) || (tab === 'groups' && activeGroup) ? (
          <>
            <div style={{ padding: '0.9rem 1.25rem', borderBottom: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div>
                <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>
                  {tab === 'chats'
                    ? activeThread.player === user?.id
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
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setCouponOpen(true)}>
                  <Tag size={14} /> Issue Coupon
                </button>
              )}
              {tab === 'groups' && (
                <button
                  type="button"
                  className={`btn btn-sm ${activeGroup.is_member ? 'btn-outline' : 'btn-primary'}`}
                  onClick={() => joinGroupMutation.mutate(activeGroup.id)}
                >
                  {activeGroup.is_member ? 'Leave Group' : 'Join Group'}
                </button>
              )}
            </div>

            <div style={{ flex: 1, padding: '1.15rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.7rem', maxHeight: 380 }}>
              {activeItems.length === 0 ? (
                <p style={{ margin: 'auto', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Say hello! Send a message below to start chatting.
                </p>
              ) : (
                activeItems.map((m) => {
                  const isMine = m.sender === user?.id;
                  const body = m.message ?? m.text;
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: isMine ? 'flex-end' : 'flex-start',
                        maxWidth: '78%',
                        background: isMine ? 'var(--brand-navy)' : 'var(--bg-secondary)',
                        color: isMine ? '#ffffff' : 'var(--text-primary)',
                        padding: '0.65rem 0.9rem',
                        borderRadius: '14px',
                        fontSize: '0.88rem',
                        display: 'grid',
                        gap: '0.3rem',
                      }}
                    >
                      {!isMine && (
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--brand-lime)' }}>
                          {m.sender_name}
                        </span>
                      )}
                      <span>{body}</span>
                      {m.coupon_code && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(m.coupon_code)}
                          style={{
                            marginTop: '0.2rem',
                            background: 'var(--brand-lime)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '0.35rem 0.65rem',
                            fontWeight: 800,
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            width: 'fit-content',
                          }}
                        >
                          <Copy size={13} /> Code: {m.coupon_code} (Tap to Copy)
                        </button>
                      )}
                      <span style={{ fontSize: '0.68rem', opacity: 0.7 }}>{formatDateShort(m.created_at)}</span>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Emoji Quick Bar + Composer */}
            <div style={{ borderTop: '1px solid var(--border-neutral)', padding: '0.65rem 1rem', display: 'grid', gap: '0.45rem' }}>
              <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setDraft((d) => `${d}${em}`)}
                    style={{
                      border: '1px solid var(--border-neutral)',
                      background: '#ffffff',
                      borderRadius: '999px',
                      padding: '0.15rem 0.45rem',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                    }}
                  >
                    {em}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  sendMutation.mutate(draft.trim());
                }}
                style={{ display: 'flex', gap: '0.6rem' }}
              >
                <input
                  type="text"
                  className="form-control"
                  placeholder="Write a message..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" disabled={sendMutation.isPending}>
                  <Send size={16} /> Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div style={{ margin: 'auto', padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Select a chat or click <strong>New Direct Message</strong> / <strong>Create Group</strong> to begin.
          </div>
        )}
      </div>

      {/* New Direct Message Modal */}
      <Modal isOpen={newChatOpen} onClose={() => setNewChatOpen(false)} title="New Message — Search People">
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '2.2rem' }}
              placeholder="Search players, ground owners, or hosts..."
              value={searchPeople}
              onChange={(e) => setSearchPeople(e.target.value)}
            />
          </div>
          <div style={{ maxHeight: 280, overflowY: 'auto', display: 'grid', gap: '0.45rem' }}>
            {people.map((p) => (
              <button
                key={p.id}
                type="button"
                className="surface-card"
                style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left' }}
                onClick={() => startDirectMutation.mutate(p.id)}
              >
                <div>
                  <strong style={{ color: 'var(--brand-navy)', fontSize: '0.9rem' }}>{p.name}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                    {p.role?.replace('_', ' ')} {p.city ? `· ${p.city}` : ''}
                  </div>
                </div>
                <span className="btn btn-primary btn-sm">Message</span>
              </button>
            ))}
          </div>
        </div>
      </Modal>

      {/* Create Group Modal */}
      <Modal isOpen={newGroupOpen} onClose={() => setNewGroupOpen(false)} title="Create Community Group">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createGroupMutation.mutate();
          }}
          style={{ display: 'grid', gap: '0.85rem' }}
        >
          <div className="form-group">
            <label className="form-label">Group Name</label>
            <input
              type="text"
              required
              className="form-control"
              placeholder="e.g. Lahore Night Futsal Squad"
              value={groupForm.name}
              onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Sport</label>
            <input
              type="text"
              className="form-control"
              placeholder="Futsal / Cricket / Padel"
              value={groupForm.sport}
              onChange={(e) => setGroupForm({ ...groupForm, sport: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              type="text"
              className="form-control"
              placeholder="Weekly matches & team invites"
              value={groupForm.description}
              onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={createGroupMutation.isPending}>
            {createGroupMutation.isPending ? 'Creating...' : 'Create Group'}
          </button>
        </form>
      </Modal>

      {/* Issue Coupon Modal */}
      <Modal isOpen={couponOpen} onClose={() => setCouponOpen(false)} title="Issue Discount Coupon">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            issueCouponMutation.mutate();
          }}
          style={{ display: 'grid', gap: '0.9rem' }}
        >
          <div className="form-group">
            <label className="form-label">Discount Type</label>
            <select className="form-control" value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
              <option value="percent">Percentage (% OFF)</option>
              <option value="fixed_pkr">Fixed Amount (PKR OFF)</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Discount Value</label>
            <input
              type="number"
              required
              min="1"
              className="form-control"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Message Note (Optional)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Special 15% off for your 2-hour booking!"
              value={couponNote}
              onChange={(e) => setCouponNote(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={issueCouponMutation.isPending}>
            {issueCouponMutation.isPending ? 'Sending...' : 'Send Coupon'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
