import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Repeat2, Send, Share2, ThumbsUp, Trash2 } from 'lucide-react';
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

export default function FeedPostCard({
  item,
  currentUserId,
  onReact,
  onVote,
  onComment,
  onReshare,
  onCopyShare,
  onDelete,
}) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  const resolvedMedia = item.media_file_url || item.media_url;
  const ytEmbed = resolvedMedia ? getYoutubeEmbed(resolvedMedia) : null;
  const isVid = resolvedMedia && (item.post_format === 'reel' || isVideoUrl(resolvedMedia));

  const activeReaction = REACTIONS.find((r) => r.key === item.user_reaction);
  const activeEmojis = REACTIONS.filter((r) => (item.reaction_counts?.[r.key] || 0) > 0).map((r) => r.emoji);

  return (
    <article className="surface-card" style={{ padding: '1.15rem 1.25rem', display: 'grid', gap: '0.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          {item.author_avatar ? (
            <img
              src={item.author_avatar}
              alt={item.author_name}
              style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: item.author_role === 'ground_owner' ? 'var(--brand-lime)' : 'var(--brand-navy)',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: '0.92rem',
                flexShrink: 0,
              }}
            >
              {item.author_name?.[0]?.toUpperCase() || 'U'}
            </span>
          )}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <strong style={{ color: 'var(--text-primary)' }}>{item.author_name}</strong>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '0.1rem 0.42rem',
                  borderRadius: '5px',
                  background: item.author_role === 'ground_owner' ? 'var(--brand-lime-soft)' : 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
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
            <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              {formatDateShort(item.created_at)} · {item.shared_post ? 'RESHARED' : item.post_format.toUpperCase()}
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

      {item.shared_post && (
        <div
          style={{
            border: '1px solid var(--border-neutral)',
            borderLeft: '4px solid var(--brand-lime)',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            background: 'var(--bg-secondary)',
            display: 'grid',
            gap: '0.45rem',
          }}
        >
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {item.shared_post.author_name}
            {item.shared_post.ground_name ? ` · ${item.shared_post.ground_name}` : ''}
          </div>
          {item.shared_post.caption && <p style={{ margin: 0, fontSize: '0.88rem' }}>{item.shared_post.caption}</p>}
          {item.shared_post.poll_question && <strong style={{ fontSize: '0.88rem' }}>{item.shared_post.poll_question}</strong>}
          {item.shared_post.media_url && (
            <img
              src={item.shared_post.media_url}
              alt="Reshared media"
              style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: '8px' }}
            />
          )}
        </div>
      )}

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
          <strong style={{ fontSize: '0.96rem', color: 'var(--text-primary)' }}>{item.poll_question}</strong>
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
                  background: 'var(--bg-main)',
                  color: 'var(--text-primary)',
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
                    background: voted ? 'rgba(137, 198, 1, 0.22)' : 'rgba(100, 116, 139, 0.14)',
                    transition: 'width 0.25s ease',
                  }}
                />
                <span style={{ position: 'relative', fontWeight: voted ? 700 : 500, fontSize: '0.88rem' }}>{opt.label}</span>
                <span style={{ position: 'relative', fontSize: '0.78rem', fontWeight: 700 }}>
                  {opt.percent}% ({opt.votes})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Facebook-style Compact Stats Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)', paddingTop: '0.15rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          {activeEmojis.length > 0 ? <span>{activeEmojis.join('')}</span> : <ThumbsUp size={13} />}
          <span>{item.total_reactions || 0}</span>
        </span>
        <span>
          {item.comments_count || 0} comments · {item.shares_count || 0} reshares
        </span>
      </div>

      {/* Facebook-style 4-Button Action Bar (Like with hover tray, Comment, Reshare, Share) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '0.25rem',
          paddingTop: '0.35rem',
          borderTop: '1px solid var(--border-neutral)',
          position: 'relative',
        }}
      >
        <div
          style={{ position: 'relative' }}
          onMouseEnter={() => setPickerOpen(true)}
          onMouseLeave={() => setPickerOpen(false)}
        >
          {pickerOpen && (
            <div
              className="surface-card"
              style={{
                position: 'absolute',
                bottom: '100%',
                left: 0,
                marginBottom: 4,
                padding: '0.3rem 0.45rem',
                borderRadius: '999px',
                display: 'flex',
                gap: '0.25rem',
                boxShadow: 'var(--shadow-md)',
                zIndex: 30,
              }}
            >
              {REACTIONS.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  title={r.label}
                  onClick={() => {
                    onReact(item.id, r.key);
                    setPickerOpen(false);
                  }}
                  style={{
                    border: 'none',
                    background: item.user_reaction === r.key ? 'var(--brand-lime-soft)' : 'transparent',
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    fontSize: '1.1rem',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {r.emoji}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => onReact(item.id, item.user_reaction || 'like')}
            style={{
              width: '100%',
              padding: '0.45rem 0.35rem',
              borderRadius: '8px',
              border: 'none',
              background: activeReaction ? 'var(--brand-lime-soft)' : 'transparent',
              color: activeReaction ? 'var(--brand-lime-active)' : 'var(--text-secondary)',
              fontWeight: 700,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
            }}
          >
            {activeReaction ? <span>{activeReaction.emoji}</span> : <ThumbsUp size={15} />}
            <span>{activeReaction ? activeReaction.label : 'Like'}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCommentsOpen((o) => !o)}
          style={{
            padding: '0.45rem 0.35rem',
            borderRadius: '8px',
            border: 'none',
            background: commentsOpen ? 'var(--bg-secondary)' : 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
          }}
        >
          <MessageCircle size={15} /> Comment
        </button>

        <button
          type="button"
          onClick={() => onReshare?.(item.id)}
          style={{
            padding: '0.45rem 0.35rem',
            borderRadius: '8px',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
          }}
        >
          <Repeat2 size={15} /> Reshare
        </button>

        <button
          type="button"
          onClick={() => onCopyShare?.(item)}
          style={{
            padding: '0.45rem 0.35rem',
            borderRadius: '8px',
            border: 'none',
            background: 'transparent',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
          }}
        >
          <Share2 size={15} /> Share
        </button>
      </div>

      {/* Comments Drawer */}
      {commentsOpen && (
        <div style={{ display: 'grid', gap: '0.6rem', background: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: '10px' }}>
          {(item.comments || []).length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No comments yet. Start the conversation!</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.45rem', maxHeight: 220, overflowY: 'auto' }}>
              {(item.comments || []).map((c) => (
                <div key={c.id} style={{ background: 'var(--bg-main)', padding: '0.55rem 0.75rem', borderRadius: '8px', fontSize: '0.83rem', border: '1px solid var(--border-neutral)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{c.author_name}</strong>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{formatDateShort(c.created_at)}</span>
                  </div>
                  <p style={{ margin: '0.2rem 0 0', color: 'var(--text-primary)' }}>{c.text}</p>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              onComment?.(item.id, commentText.trim(), () => setCommentText(''));
            }}
            style={{ display: 'flex', gap: '0.45rem' }}
          >
            <input
              type="text"
              className="form-control"
              style={{ minHeight: 36, fontSize: '0.84rem' }}
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ minHeight: 36 }}>
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
