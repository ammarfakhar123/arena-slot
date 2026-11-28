import { Link } from 'react-router-dom';
import { ThumbsUp, Trash2 } from 'lucide-react';
import { formatDateShort } from '../../utils/format';

const REACTIONS = [
  { key: 'like', label: 'Like', emoji: '👍' },
  { key: 'fire', label: 'Fire', emoji: '🔥' },
  { key: 'clap', label: 'Clap', emoji: '👏' },
  { key: 'love', label: 'Love', emoji: '❤️' },
];

function isVideoUrl(url = '') {
  return /\.(mp4|webm|ogg|mov)(\?|$)/i.test(url);
}

function getYoutubeEmbed(url = '') {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

export default function FeedPostCard({ item, currentUserId, onReact, onVote, onDelete }) {
  const resolvedMedia = item.media_file_url || item.media_url;
  const ytEmbed = resolvedMedia ? getYoutubeEmbed(resolvedMedia) : null;
  const isVid = resolvedMedia && (item.post_format === 'reel' || isVideoUrl(resolvedMedia));

  return (
    <article className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.85rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: item.author_role === 'ground_owner' ? 'var(--brand-lime)' : 'var(--brand-navy)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: '0.9rem',
            }}
          >
            {item.author_name?.[0]?.toUpperCase() || 'U'}
          </span>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <strong style={{ color: 'var(--brand-navy)' }}>{item.author_name}</strong>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '0.12rem 0.45rem',
                  borderRadius: '5px',
                  background: item.author_role === 'ground_owner' ? 'var(--brand-lime-soft)' : 'var(--bg-secondary)',
                  color: 'var(--brand-navy)',
                }}
              >
                {item.author_role === 'ground_owner' ? 'Ground Owner' : item.author_role}
              </span>
              {item.ground_name && (
                <Link to={`/grounds/${item.ground}`} style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--brand-lime)' }}>
                  @ {item.ground_name}
                </Link>
              )}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              {formatDateShort(item.created_at)} · {item.post_format.toUpperCase()}
            </span>
          </div>
        </div>

        {item.author === currentUserId && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onDelete(item.id)}
            aria-label="Delete post"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {item.caption && <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.55 }}>{item.caption}</p>}

      {resolvedMedia && (
        <div style={{ borderRadius: '10px', overflow: 'hidden', background: '#010120', maxHeight: 420 }}>
          {ytEmbed ? (
            <iframe src={ytEmbed} title="ArenaSlot Reel" style={{ width: '100%', height: 340, border: 0 }} allowFullScreen />
          ) : isVid ? (
            <video src={resolvedMedia} controls style={{ width: '100%', maxHeight: 400, display: 'block' }} />
          ) : (
            <img src={resolvedMedia} alt="Feed media" style={{ width: '100%', maxHeight: 400, objectFit: 'cover', display: 'block' }} />
          )}
        </div>
      )}

      {item.post_format === 'poll' && item.poll_question && (
        <div style={{ display: 'grid', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.9rem', borderRadius: '10px' }}>
          <strong style={{ fontSize: '0.96rem', color: 'var(--brand-navy)' }}>{item.poll_question}</strong>
          {(item.poll_results || []).map((opt) => {
            const voted = item.user_vote_index === opt.index;
            return (
              <button
                key={opt.index}
                type="button"
                onClick={() => onVote(item.id, opt.index)}
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  textAlign: 'left',
                  padding: '0.6rem 0.85rem',
                  borderRadius: '8px',
                  border: voted ? '2px solid var(--brand-lime)' : '1px solid var(--border-neutral)',
                  background: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    insetBlock: 0,
                    left: 0,
                    width: `${opt.percent}%`,
                    background: voted ? 'rgba(137, 198, 1, 0.22)' : 'rgba(1, 1, 32, 0.06)',
                    transition: 'width 0.25s ease',
                  }}
                />
                <span style={{ position: 'relative', fontWeight: voted ? 700 : 500, fontSize: '0.88rem' }}>{opt.label}</span>
                <span style={{ position: 'relative', fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-navy)' }}>
                  {opt.percent}% ({opt.votes})
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', paddingTop: '0.4rem', borderTop: '1px solid var(--border-neutral)' }}>
        {REACTIONS.map((r) => {
          const active = item.user_reaction === r.key;
          const count = item.reaction_counts?.[r.key] || 0;
          return (
            <button
              key={r.key}
              type="button"
              onClick={() => onReact(item.id, r.key)}
              style={{
                padding: '0.32rem 0.7rem',
                borderRadius: '999px',
                border: active ? '1px solid var(--brand-lime)' : '1px solid var(--border-neutral)',
                background: active ? 'var(--brand-lime-soft)' : '#ffffff',
                color: 'var(--brand-navy)',
                fontSize: '0.8rem',
                fontWeight: active ? 700 : 500,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <span>{r.emoji}</span>
              <span>{r.label}</span>
              {count > 0 && <strong>{count}</strong>}
            </button>
          );
        })}
        <span style={{ marginLeft: 'auto', fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <ThumbsUp size={13} /> {item.total_reactions || 0} reactions
        </span>
      </div>
    </article>
  );
}
