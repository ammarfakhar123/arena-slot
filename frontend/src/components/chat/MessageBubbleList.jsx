import { Copy } from 'lucide-react';
import { formatDateShort } from '../../utils/format';

export default function MessageBubbleList({ items, currentUserId, onCopyCode, bottomRef }) {
  return (
    <div style={{ flex: 1, padding: '1.15rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.7rem', maxHeight: 380 }}>
      {items.length === 0 ? (
        <p style={{ margin: 'auto', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Say hello! Send a message below to start chatting.
        </p>
      ) : (
        items.map((m) => {
          const isMine = m.sender === currentUserId;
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
                  onClick={() => onCopyCode(m.coupon_code)}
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
  );
}
