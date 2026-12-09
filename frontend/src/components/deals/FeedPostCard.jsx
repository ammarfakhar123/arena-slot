import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Plus, Repeat2, Send, Share2, ThumbsUp, Trash2, UserCheck, UserPlus, X } from 'lucide-react';
import { formatDateShort } from '../../utils/format';
import VerifiedBadge from '../ui/VerifiedBadge';

// 6 primary quick reactions shown on hover/press (matching Facebook/WhatsApp style)
const QUICK_REACTIONS = [
  { key: 'like', label: 'Like', emoji: '👍' },
  { key: 'love', label: 'Love', emoji: '❤️' },
  { key: 'haha', label: 'Haha', emoji: '😂' },
  { key: 'wow', label: 'Wow', emoji: '😮' },
  { key: 'sad', label: 'Sad', emoji: '😢' },
  { key: 'fire', label: 'Fire', emoji: '🔥' },
];

// Full WhatsApp-style extended emoji drawer opened via the '+' button
const WHATSAPP_EMOJIS = [
  '👍', '❤️', '😂', '😮', '😢', '🙏',
  '🔥', '👏', '🎉', '🤝', '💯', '🏆',
  '⚽', '🏏', '🏸', '🥊', '💪', '😎',
  '😍', '🤩', '🥳', '😭', '😡', '🤯',
  '🙌', '👀', '🎯', '⚡', '🚀', '🌟',
];

function resolveReactionDisplay(key) {
  if (!key) return null;
  const preset = QUICK_REACTIONS.find((r) => r.key === key);
  if (preset) return preset;
  return { key, label: 'Reacted', emoji: key };
}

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
  onFollowAuthor,
}) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [fullEmojiOpen, setFullEmojiOpen] = useState(false);
  const closeTimerRef = useRef(null);

  const openTray = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setPickerOpen(true);
  };

  const scheduleCloseTray = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      if (!fullEmojiOpen) setPickerOpen(false);
    }, 220);
  };

  const resolvedMedia = item.media_file_url || item.media_url;
  const ytEmbed = resolvedMedia ? getYoutubeEmbed(resolvedMedia) : null;
  const isVid = resolvedMedia && (item.post_format === 'reel' || isVideoUrl(resolvedMedia));

  const activeReaction = resolveReactionDisplay(item.user_reaction);
  const activeEmojis = Object.entries(item.reaction_counts || {})
    .filter(([, count]) => count > 0)
    .map(([key]) => resolveReactionDisplay(key)?.emoji)
    .filter(Boolean);

  const triggerReact = (reactionKey) => {
    onReact?.(item.id, reactionKey);
    setPickerOpen(false);
    setFullEmojiOpen(false);
  };

  return (
    <article className="surface-card" style={{ padding: '1.15rem 1.25rem', display: 'grid', gap: '0.8rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
          <Link to={`/u/${item.author}`} style={{ display: 'inline-flex', flexShrink: 0 }}>
            {item.author_avatar ? (
              <img
                src={item.author_avatar}
                alt={item.author_name}
                style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border-neutral)' }}
              />
            ) : (
              <span
                style={{
                  width: 42,
                  height: 42,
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
          </Link>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
              <Link to={`/u/${item.author}`} style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}>
                {item.author_name}
              </Link>
              <VerifiedBadge badge={item.author_badge} size={15} />
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '0.1rem 0.42rem',
                  borderRadius: '5px',
                  background: item.author_is_official
                    ? '#e0f2fe'
                    : item.author_role === 'ground_owner'
                      ? 'var(--brand-lime-soft)'
                      : 'var(--bg-secondary)',
                  color: item.author_is_official ? '#0369a1' : 'var(--text-primary)',
                }}
              >
                {item.author_is_official ? 'Official' : item.author_role === 'ground_owner' ? 'Ground Owner' : item.author_role}
              </span>
              {currentUserId && item.author !== currentUserId && onFollowAuthor && (
                item.author_is_official || item.author_is_mandatory_follow ? (
                  <span
                    title="Official ArenaSlot account — always followed"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      color: '#0369a1',
                      background: '#f0f9ff',
                      border: '1px solid #bae6fd',
                      borderRadius: '999px',
                      padding: '0.1rem 0.5rem',
                    }}
                  >
                    <UserCheck size={12} /> Following
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFollowAuthor(item.author)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.22rem',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      borderRadius: '999px',
                      padding: '0.12rem 0.58rem',
                      border: item.author_is_followed ? '1px solid var(--border-neutral)' : '1px solid var(--brand-navy)',
                      background: item.author_is_followed ? 'var(--bg-secondary)' : 'transparent',
                      color: item.author_is_followed ? 'var(--text-secondary)' : 'var(--brand-navy)',
                      cursor: 'pointer',
                    }}
                  >
                    {item.author_is_followed ? (
                      <>
                        <UserCheck size={12} /> Following
                      </>
                    ) : (
                      <>
                        <UserPlus size={12} /> Follow
                      </>
                    )}
                  </button>
                )
              )}
              {item.ground_name && (
                <Link
                  to={`/grounds/${item.ground}`}
                  style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--brand-lime)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                >
                  @ {item.ground_name}
                  <VerifiedBadge badge={item.ground_badge} size={13} />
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {item.shared_post.author_avatar && (
              <img
                src={item.shared_post.author_avatar}
                alt={item.shared_post.author_name}
                style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-neutral)' }}
              />
            )}
            <Link
              to={item.shared_post.author ? `/u/${item.shared_post.author}` : '#'}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem', color: 'var(--text-primary)', textDecoration: 'none' }}
            >
              <span>{item.shared_post.author_name}</span>
              <VerifiedBadge badge={item.shared_post.author_badge} size={13} />
            </Link>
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

      {/* Compact Stats Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-secondary)', paddingTop: '0.15rem' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          {activeEmojis.length > 0 ? <span style={{ fontSize: '0.95rem' }}>{activeEmojis.slice(0, 6).join(' ')}</span> : <ThumbsUp size={13} />}
          <span>{item.total_reactions || 0}</span>
        </span>
        <span>
          {item.comments_count || 0} comments · {item.shares_count || 0} reshares
        </span>
      </div>

      {/* Action Bar: Like (with 6 quick emojis + WhatsApp '+' full emoji tray), Comment, Reshare, Share */}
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
          onMouseEnter={openTray}
          onMouseLeave={scheduleCloseTray}
        >
          {(pickerOpen || fullEmojiOpen) && (
            <div
              onMouseEnter={openTray}
              onMouseLeave={scheduleCloseTray}
              style={{
                position: 'absolute',
                bottom: '100%',
                left: 0,
                paddingBottom: 6, // Seamless hover bridge so moving mouse into tray never closes it
                zIndex: 40,
              }}
            >
              {fullEmojiOpen ? (
                <div
                  className="surface-card"
                  style={{
                    width: 280,
                    padding: '0.6rem',
                    borderRadius: '14px',
                    boxShadow: 'var(--shadow-lg)',
                    display: 'grid',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      Choose Reaction
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFullEmojiOpen(false);
                        setPickerOpen(false);
                      }}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2 }}
                      aria-label="Close emoji picker"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.25rem' }}>
                    {WHATSAPP_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => triggerReact(emoji)}
                        style={{
                          border: 'none',
                          background: item.user_reaction === emoji ? 'var(--brand-lime-soft)' : 'transparent',
                          borderRadius: '8px',
                          height: 34,
                          fontSize: '1.15rem',
                          cursor: 'pointer',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div
                  className="surface-card"
                  style={{
                    padding: '0.32rem 0.45rem',
                    borderRadius: '999px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                    boxShadow: 'var(--shadow-md)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {QUICK_REACTIONS.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      title={r.label}
                      onClick={() => triggerReact(r.key)}
                      style={{
                        border: 'none',
                        background: item.user_reaction === r.key ? 'var(--brand-lime-soft)' : 'transparent',
                        borderRadius: '50%',
                        width: 32,
                        height: 32,
                        fontSize: '1.12rem',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      {r.emoji}
                    </button>
                  ))}
                  <button
                    type="button"
                    title="More Emojis"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFullEmojiOpen(true);
                    }}
                    style={{
                      border: '1px solid var(--border-neutral)',
                      background: 'var(--bg-secondary)',
                      color: 'var(--brand-navy)',
                      borderRadius: '50%',
                      width: 30,
                      height: 30,
                      cursor: 'pointer',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                    aria-label="Open full emoji picker"
                  >
                    <Plus size={15} />
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => triggerReact(item.user_reaction || 'like')}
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
            {activeReaction ? <span style={{ fontSize: '1rem' }}>{activeReaction.emoji}</span> : <ThumbsUp size={15} />}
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
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No comments yet. Mention someone with @Name to tag them!</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.45rem', maxHeight: 220, overflowY: 'auto' }}>
              {(item.comments || []).map((c) => (
                <div key={c.id} style={{ background: 'var(--bg-main)', padding: '0.55rem 0.75rem', borderRadius: '8px', fontSize: '0.83rem', border: '1px solid var(--border-neutral)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <Link to={`/u/${c.author}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none' }}>
                      {c.author_avatar ? (
                        <img
                          src={c.author_avatar}
                          alt={c.author_name}
                          style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '1px solid var(--border-neutral)' }}
                        />
                      ) : (
                        <span
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            background: 'var(--brand-navy)',
                            color: '#ffffff',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {c.author_name?.[0]?.toUpperCase() || 'U'}
                        </span>
                      )}
                      <strong style={{ color: 'var(--text-primary)' }}>{c.author_name}</strong>
                      <VerifiedBadge badge={c.author_badge} size={13} />
                    </Link>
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
              placeholder="Write a comment or @Name to tag..."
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
