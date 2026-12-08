import { Trash2 } from 'lucide-react';
import { formatDateShort } from '../../../utils/format';

export default function AdminStoriesSection({ stories, onDeleteStory }) {
  if (!stories.length) return null;

  return (
    <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.75rem' }}>
      <strong style={{ fontSize: '0.96rem', color: 'var(--brand-navy)' }}>Active 24h Stories ({stories.length})</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
        {stories.map((s) => (
          <div key={s.id} className="surface-card" style={{ padding: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ minWidth: 0 }}>
              <strong style={{ fontSize: '0.86rem', color: 'var(--brand-navy)' }}>{s.author_name}</strong>
              <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {s.caption || 'Media Story'} · {formatDateShort(s.created_at)}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => onDeleteStory(s.id)}
              title="Delete Story"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
