import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, MessageSquare, Send, X } from 'lucide-react';
import { chatApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

// Plays a soft chime using the browser Web Audio API when a new chat message arrives (no MP3 file needed)
function playMessageChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(784, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1046, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // Browsers block audio before first click; ignore safely
  }
}

export default function FloatingChatWidget() {
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [draft, setDraft] = useState('');
  const prevMsgCountRef = useRef(0);
  const prevThreadsSignatureRef = useRef('');

  const enabled = isAuthenticated && (user?.role === 'player' || user?.role === 'ground_owner');
  const isOwner = user?.role === 'ground_owner';

  // Auto-check chat threads every 6 seconds so new incoming chats pop up automatically
  const { data: threads = [] } = useQuery({
    queryKey: ['chat-threads'],
    queryFn: chatApi.listThreads,
    enabled,
    refetchInterval: 6000,
  });

  // Compare thread message signature to detect new messages and ring playMessageChime()
  useEffect(() => {
    const signature = threads
      .map((t) => `${t.id}:${t.last_message?.id || ''}:${t.updated_at || ''}`)
      .join('|');
    if (prevThreadsSignatureRef.current && signature !== prevThreadsSignatureRef.current && threads.length > 0) {
      setDismissed(false);
      playMessageChime();
    }
    prevThreadsSignatureRef.current = signature;
  }, [threads]);

  useEffect(() => {
    if (!activeThreadId && threads.length > 0) {
      setActiveThreadId(threads[0].id);
    }
  }, [threads, activeThreadId]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  // Auto-refresh active conversation messages every 4 seconds
  const { data: messages = [] } = useQuery({
    queryKey: ['chat-messages', activeThreadId],
    queryFn: () => chatApi.listMessages(activeThreadId),
    enabled: Boolean(enabled && activeThreadId),
    refetchInterval: 4000,
  });

  // Ring chime only if the newest message was sent by the other person
  useEffect(() => {
    if (messages.length > prevMsgCountRef.current && prevMsgCountRef.current > 0) {
      const latest = messages[messages.length - 1];
      if (latest && latest.sender !== user?.id) {
        setDismissed(false);
        playMessageChime();
      }
    }
    prevMsgCountRef.current = messages.length;
  }, [messages, user?.id]);

  const sendMutation = useMutation({
    mutationFn: (text) => chatApi.sendMessage(activeThreadId, text),
    onSuccess: () => {
      setDraft('');
      queryClient.invalidateQueries({ queryKey: ['chat-messages', activeThreadId] });
      queryClient.invalidateQueries({ queryKey: ['chat-threads'] });
    },
  });

  if (!enabled || threads.length === 0 || (dismissed && !open)) return null;

  return (
    <div
      style={{
        position: 'fixed',
        right: '1.25rem',
        bottom: '1.25rem',
        zIndex: 120,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '0.65rem',
      }}
    >
      {open && (
        <div
          className="surface-card"
          style={{
            width: 'min(360px, calc(100vw - 2rem))',
            height: 430,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 20px 50px rgba(1, 1, 32, 0.28)',
            border: '1px solid var(--border-strong)',
          }}
        >
          {/* Messenger-style Header with Ground Name */}
          <div
            style={{
              background: 'var(--brand-navy)',
              color: '#ffffff',
              padding: '0.75rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              borderBottom: '2px solid var(--brand-lime)',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', fontSize: '0.92rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeThread ? activeThread.ground_name : 'ArenaSlot Chat'}
              </strong>
              <span style={{ fontSize: '0.73rem', color: 'var(--brand-lime)' }}>
                {activeThread
                  ? isOwner
                    ? `Player: ${activeThread.player_name}`
                    : `Owner: ${activeThread.owner_name}`
                  : 'Negotiate bookings & coupons'}
              </span>
            </div>

            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              style={{ background: 'transparent', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Ground Thread Selector */}
          {threads.length > 1 && (
            <div style={{ padding: '0.45rem 0.75rem', borderBottom: '1px solid var(--border-neutral)', background: 'var(--bg-secondary)' }}>
              <select
                aria-label="Switch ground chat"
                className="form-control"
                style={{ minHeight: 32, fontSize: '0.8rem', paddingBlock: '0.2rem' }}
                value={activeThreadId || ''}
                onChange={(e) => setActiveThreadId(Number(e.target.value))}
              >
                {threads.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.ground_name} ({isOwner ? t.player_name : t.ground_city})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Messages */}
          <div style={{ flex: 1, padding: '0.85rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {threads.length === 0 ? (
              <p style={{ margin: 'auto', textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Open any ground page and click &ldquo;Chat &amp; Negotiate with Owner&rdquo; to start chatting!
              </p>
            ) : (
              messages.map((m) => {
                const mine = m.sender === user?.id;
                return (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: mine ? 'flex-end' : 'flex-start',
                      maxWidth: '82%',
                      background: mine ? 'var(--brand-navy)' : 'var(--bg-secondary)',
                      color: mine ? '#ffffff' : 'var(--text-primary)',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.83rem',
                      display: 'grid',
                      gap: '0.3rem',
                    }}
                  >
                    <span>{m.message}</span>
                    {m.coupon_code && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(m.coupon_code);
                          pushToast(`Copied ${m.coupon_code}`, 'success');
                        }}
                        style={{
                          background: 'var(--brand-lime)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '0.25rem 0.5rem',
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          width: 'fit-content',
                        }}
                      >
                        <Copy size={11} /> {m.coupon_code}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {activeThread && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!draft.trim()) return;
                sendMutation.mutate(draft.trim());
              }}
              style={{ padding: '0.55rem', borderTop: '1px solid var(--border-neutral)', display: 'flex', gap: '0.4rem' }}
            >
              <input
                type="text"
                className="form-control"
                style={{ minHeight: 36, fontSize: '0.84rem' }}
                placeholder="Type a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ minHeight: 36 }} disabled={sendMutation.isPending}>
                <Send size={14} />
              </button>
            </form>
          )}
        </div>
      )}

      {/* Persistent Floating Messenger-style Toggle with Dismiss Cross */}
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle negotiation chat"
          style={{
            height: 50,
            paddingInline: activeThread ? '1rem' : '0',
            width: activeThread ? 'auto' : 50,
            borderRadius: '999px',
            background: 'var(--brand-navy)',
            color: '#ffffff',
            border: '2px solid var(--brand-lime)',
            boxShadow: '0 10px 28px rgba(1, 1, 32, 0.35)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.55rem',
            fontWeight: 700,
            fontSize: '0.86rem',
          }}
        >
          <MessageSquare size={19} color="var(--brand-lime)" />
          {activeThread && (
            <span style={{ maxWidth: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeThread.ground_name}
            </span>
          )}
          {threads.length > 0 && (
            <span
              style={{
                background: 'var(--brand-lime)',
                color: '#ffffff',
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '0.1rem 0.45rem',
                borderRadius: '999px',
              }}
            >
              {threads.length}
            </span>
          )}
        </button>

        {!open && (
          <button
            type="button"
            aria-label="Hide chat bubble"
            title="Hide chat bubble"
            onClick={() => {
              setOpen(false);
              setDismissed(true);
            }}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'rgba(1, 1, 32, 0.85)',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.35)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
