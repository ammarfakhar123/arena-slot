import { Send } from 'lucide-react';

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '😂', '🙌', '⚽'];

export default function MessageComposerBar({ draft, onDraftChange, onSend, sending }) {
  return (
    <div style={{ borderTop: '1px solid var(--border-neutral)', padding: '0.65rem 1rem', display: 'grid', gap: '0.45rem' }}>
      <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
        {QUICK_EMOJIS.map((em) => (
          <button
            key={em}
            type="button"
            onClick={() => onDraftChange((d) => `${d}${em}`)}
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
          onSend(draft.trim());
        }}
        style={{ display: 'flex', gap: '0.6rem' }}
      >
        <input
          type="text"
          className="form-control"
          placeholder="Write a message..."
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={sending}>
          <Send size={16} /> Send
        </button>
      </form>
    </div>
  );
}
