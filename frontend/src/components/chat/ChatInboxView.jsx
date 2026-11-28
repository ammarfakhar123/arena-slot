import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, MessageSquare, Send, Tag } from 'lucide-react';
import { chatApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort } from '../../utils/format';
import EmptyState from '../ui/EmptyState';
import LoadingSkeleton from '../ui/LoadingSkeleton';

export default function ChatInboxView({ initialThreadId = null }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [activeThreadId, setActiveThreadId] = useState(initialThreadId);
  const [draft, setDraft] = useState('');
  const [couponOpen, setCouponOpen] = useState(false);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('15');
  const [couponNote, setCouponNote] = useState('');

  const isOwner = user?.role === 'ground_owner';

  const { data: threads = [], isLoading: loadingThreads } = useQuery({
    queryKey: ['chat-threads'],
    queryFn: chatApi.listThreads,
    refetchInterval: 8000,
  });

  useEffect(() => {
    if (!activeThreadId && threads.length > 0) {
      setActiveThreadId(threads[0].id);
    }
  }, [threads, activeThreadId]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  const { data: messages = [], isLoading: loadingMsgs } = useQuery({
    queryKey: ['chat-messages', activeThreadId],
    queryFn: () => chatApi.listMessages(activeThreadId),
    enabled: Boolean(activeThreadId),
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: (text) => chatApi.sendMessage(activeThreadId, text),
    onSuccess: () => {
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not send message.'), 'error'),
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
      pushToast(`Coupon ${res.coupon.code} sent to player!`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not issue coupon.'), 'error'),
  });

  const handleCopyCode = (code) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      pushToast(`Copied coupon code ${code}`, 'success');
    }
  };

  if (loadingThreads) return <LoadingSkeleton height={340} />;

  if (threads.length === 0) {
    return (
      <EmptyState
        title="No negotiation chats yet"
        description={
          isOwner
            ? 'When players message you from your ground details page to negotiate bookings or discounts, conversations will appear here.'
            : 'Open any ground details page and click "Chat & Negotiate with Owner" to start a conversation.'
        }
      />
    );
  }

  return (
    <div
      className="surface-card"
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(240px, 300px) minmax(0, 1fr)',
        minHeight: 480,
        overflow: 'hidden',
      }}
    >
      {/* Left Thread List */}
      <aside style={{ borderRight: '1px solid var(--border-neutral)', overflowY: 'auto', background: 'var(--bg-secondary)' }}>
        <div style={{ padding: '0.9rem 1rem', borderBottom: '1px solid var(--border-neutral)', fontWeight: 700, fontSize: '0.9rem', color: 'var(--brand-navy)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <MessageSquare size={16} color="var(--brand-lime-active)" />
          Conversations ({threads.length})
        </div>
        {threads.map((t) => {
          const selected = t.id === activeThreadId;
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
                gap: '0.25rem',
              }}
            >
              <strong style={{ fontSize: '0.9rem', color: 'var(--brand-navy)' }}>
                {isOwner ? t.player_name : t.ground_name}
              </strong>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                {isOwner ? t.ground_name : `${t.ground_city} · Owner: ${t.owner_name}`}
              </span>
              {t.last_message && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {t.last_message.message}
                </span>
              )}
            </button>
          );
        })}
      </aside>

      {/* Right Active Conversation */}
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {activeThread && (
          <>
            <div style={{ padding: '0.9rem 1.2rem', borderBottom: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>
                  {isOwner ? `${activeThread.player_name} — ${activeThread.ground_name}` : activeThread.ground_name}
                </strong>
                <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {isOwner ? 'Negotiation & custom discount thread' : `Chatting with ${activeThread.owner_name}`}
                </span>
              </div>

              {isOwner && (
                <button
                  type="button"
                  className={`btn btn-sm ${couponOpen ? 'btn-navy' : 'btn-primary'}`}
                  onClick={() => setCouponOpen((v) => !v)}
                >
                  <Tag size={14} /> Issue Discount Coupon
                </button>
              )}
            </div>

            {isOwner && couponOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  issueCouponMutation.mutate();
                }}
                style={{
                  padding: '0.9rem 1.2rem',
                  background: 'var(--brand-lime-soft)',
                  borderBottom: '1px solid var(--brand-lime-border)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.65rem',
                  alignItems: 'flex-end',
                }}
              >
                <div className="form-group" style={{ minWidth: 130 }}>
                  <label className="form-label">Discount Type</label>
                  <select className="form-control" value={discountType} onChange={(e) => setDiscountType(e.target.value)}>
                    <option value="percent">% Off</option>
                    <option value="fixed_pkr">Fixed PKR Off</option>
                  </select>
                </div>
                <div className="form-group" style={{ width: 120 }}>
                  <label className="form-label">Value</label>
                  <input
                    type="number"
                    min="1"
                    max={discountType === 'percent' ? 90 : 20000}
                    required
                    className="form-control"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ flex: 1, minWidth: 180 }}>
                  <label className="form-label">Note (optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Special 2-hour group discount"
                    value={couponNote}
                    onChange={(e) => setCouponNote(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-navy btn-sm" disabled={issueCouponMutation.isPending}>
                  {issueCouponMutation.isPending ? 'Sending...' : 'Generate & Send Code'}
                </button>
              </form>
            )}

            <div style={{ flex: 1, padding: '1.1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: 360 }}>
              {loadingMsgs ? (
                <LoadingSkeleton height={160} />
              ) : (
                messages.map((m) => {
                  const mine = m.sender === user?.id;
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: mine ? 'flex-end' : 'flex-start',
                        maxWidth: '78%',
                        background: mine ? 'var(--brand-navy)' : 'var(--bg-secondary)',
                        color: mine ? '#ffffff' : 'var(--text-primary)',
                        padding: '0.65rem 0.9rem',
                        borderRadius: '12px',
                        border: mine ? 'none' : '1px solid var(--border-neutral)',
                        display: 'grid',
                        gap: '0.35rem',
                      }}
                    >
                      <div style={{ fontSize: '0.72rem', opacity: 0.78, display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                        <strong>{m.sender_name}</strong>
                        <span>{formatDateShort(m.created_at)}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5 }}>{m.message}</p>
                      {m.coupon_code && (
                        <div
                          style={{
                            marginTop: '0.25rem',
                            padding: '0.45rem 0.65rem',
                            borderRadius: '8px',
                            background: 'var(--brand-lime)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '0.5rem',
                            fontSize: '0.82rem',
                            fontWeight: 800,
                          }}
                        >
                          <span>COUPON: {m.coupon_code}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(m.coupon_code)}
                            style={{
                              background: 'rgba(1,1,32,0.2)',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '5px',
                              padding: '0.2rem 0.45rem',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.74rem',
                            }}
                          >
                            <Copy size={12} /> Copy
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                sendMutation.mutate(draft.trim());
              }}
              style={{ padding: '0.85rem 1rem', borderTop: '1px solid var(--border-neutral)', display: 'flex', gap: '0.6rem' }}
            >
              <input
                type="text"
                className="form-control"
                placeholder={isOwner ? 'Reply to player or negotiate terms...' : 'Ask for group discount, timing adjustment...'}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={sendMutation.isPending}>
                <Send size={15} /> Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
