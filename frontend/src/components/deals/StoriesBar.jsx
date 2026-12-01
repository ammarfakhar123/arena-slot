import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Eye, Heart, Plus, Trash2, X } from 'lucide-react';
import { dealsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDateShort } from '../../utils/format';
import Modal from '../ui/Modal';

const BG_SWATCHES = ['#010120', '#1e3a8a', '#065f46', '#7c2d12', '#581c87'];

export default function StoriesBar() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(null);
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [bgColor, setBgColor] = useState(BG_SWATCHES[0]);

  const { data: stories = [] } = useQuery({
    queryKey: ['community-stories'],
    queryFn: dealsApi.listStories,
    refetchInterval: 20000,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => dealsApi.createStory(payload),
    onSuccess: () => {
      setCreateOpen(false);
      setCaption('');
      setMediaUrl('');
      setMediaFile(null);
      queryClient.invalidateQueries({ queryKey: ['community-stories'] });
      pushToast('Story shared for 24 hours!', 'success');
    },
    onError: () => pushToast('Add text, photo, or video for your story.', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteStory(id),
    onSuccess: () => {
      setViewerIndex(null);
      queryClient.invalidateQueries({ queryKey: ['community-stories'] });
      pushToast('Story deleted.', 'success');
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mediaFile) {
      const fd = new FormData();
      fd.append('caption', caption);
      if (mediaUrl) fd.append('media_url', mediaUrl);
      fd.append('media_file', mediaFile);
      fd.append('bg_color', bgColor);
      createMutation.mutate(fd);
    } else {
      createMutation.mutate({ caption, media_url: mediaUrl, bg_color: bgColor });
    }
  };

  const activeStory = viewerIndex !== null ? stories[viewerIndex] : null;

  useEffect(() => {
    if (activeStory?.id) {
      dealsApi.viewStory(activeStory.id).then(() => {
        queryClient.invalidateQueries({ queryKey: ['community-stories'] });
      }).catch(() => {});
    }
  }, [activeStory?.id, queryClient]);

  const likeStoryMutation = useMutation({
    mutationFn: (id) => dealsApi.likeStory(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-stories'] }),
  });

  return (
    <>
      <div
        className="surface-card"
        style={{
          padding: '0.85rem',
          display: 'flex',
          gap: '0.65rem',
          overflowX: 'auto',
          alignItems: 'stretch',
        }}
      >
        {/* Create Story Card (Facebook-style) */}
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          style={{
            flex: '0 0 112px',
            height: 175,
            borderRadius: '12px',
            border: '1px solid var(--border-neutral)',
            background: '#ffffff',
            overflow: 'hidden',
            padding: 0,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
          }}
        >
          <div style={{ flex: 1, width: '100%', background: '#010120', overflow: 'hidden' }}>
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#ffffff', fontSize: '1.8rem', fontWeight: 800 }}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
          <span
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 34,
              transform: 'translateX(-50%)',
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--brand-lime)',
              color: '#ffffff',
              border: '3px solid #ffffff',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Plus size={16} />
          </span>
          <div style={{ padding: '1.1rem 0.4rem 0.5rem', fontSize: '0.76rem', fontWeight: 700, color: 'var(--brand-navy)', textAlign: 'center', width: '100%' }}>
            Create story
          </div>
        </button>

        {/* Active 24h Stories */}
        {stories.map((s, idx) => {
          const media = s.media_file_url || s.media_url;
          const isVid = media && /\.(mp4|webm|ogg|mov)(\?|$)/i.test(media);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setViewerIndex(idx)}
              style={{
                flex: '0 0 112px',
                height: 175,
                borderRadius: '12px',
                border: 'none',
                background: s.bg_color || '#010120',
                overflow: 'hidden',
                padding: 0,
                cursor: 'pointer',
                position: 'relative',
                textAlign: 'left',
              }}
            >
              {media ? (
                isVid ? (
                  <video src={media} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <img src={media} alt={s.author_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    padding: '2.6rem 0.5rem 2rem',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#ffffff',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    textAlign: 'center',
                  }}
                >
                  {s.caption}
                </div>
              )}

              {/* Author Avatar Ring */}
              <div
                style={{
                  position: 'absolute',
                  top: 8,
                  left: 8,
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: '2.5px solid var(--brand-lime)',
                  overflow: 'hidden',
                  background: '#010120',
                  color: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '0.78rem',
                  fontWeight: 800,
                }}
              >
                {s.author_avatar ? (
                  <img src={s.author_avatar} alt={s.author_name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  s.author_name?.[0]?.toUpperCase() || 'U'
                )}
              </div>

              <div
                style={{
                  position: 'absolute',
                  insetInline: 0,
                  bottom: 0,
                  padding: '0.9rem 0.5rem 0.45rem',
                  background: 'linear-gradient(transparent, rgba(1, 1, 32, 0.9))',
                  color: '#ffffff',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {s.author === user?.id ? 'Your story' : s.author_name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Create Story Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create 24h Story">
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '0.85rem' }}>
          <div className="form-group">
            <label className="form-label">Story Text / Caption</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Night Futsal match at 10 PM!"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Upload Photo or Video from Device (Optional)</label>
            <input
              type="file"
              className="form-control"
              accept="image/*,video/*"
              onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Card Color:</span>
            {BG_SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setBgColor(c)}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: c,
                  border: bgColor === c ? '3px solid var(--brand-lime)' : '1px solid #cbd5e1',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
          <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Sharing...' : 'Share to Story'}
          </button>
        </form>
      </Modal>

      {/* Story Viewer Overlay */}
      {activeStory && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(1, 1, 20, 0.92)',
            display: 'grid',
            placeItems: 'center',
            padding: '1rem',
          }}
        >
          <div
            style={{
              width: 'min(400px, 95vw)',
              height: 'min(640px, 88vh)',
              borderRadius: '16px',
              overflow: 'hidden',
              background: activeStory.bg_color || '#010120',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                insetInline: 0,
                zIndex: 3,
                padding: '0.85rem 1rem',
                background: 'linear-gradient(rgba(0,0,0,0.65), transparent)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                color: '#ffffff',
              }}
            >
              <div>
                <strong style={{ fontSize: '0.92rem' }}>{activeStory.author_name}</strong>
                <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>{formatDateShort(activeStory.created_at)}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {activeStory.author === user?.id && (
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(activeStory.id)}
                    style={{ background: 'rgba(255,255,255,0.18)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                  >
                    <Trash2 size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setViewerIndex(null)}
                  style={{ background: 'rgba(255,255,255,0.18)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {(() => {
              const media = activeStory.media_file_url || activeStory.media_url;
              const isVid = media && /\.(mp4|webm|ogg|mov)(\?|$)/i.test(media);
              if (media && isVid) {
                return <video src={media} controls autoPlay style={{ width: '100%', height: '100%', objectFit: 'contain' }} />;
              }
              if (media) {
                return <img src={media} alt={activeStory.author_name} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />;
              }
              return (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#ffffff', fontSize: '1.35rem', fontWeight: 800 }}>
                  {activeStory.caption}
                </div>
              );
            })()}

            {activeStory.caption && (activeStory.media_file_url || activeStory.media_url) && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 52,
                  insetInline: 0,
                  padding: '1rem',
                  background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
                  color: '#ffffff',
                  textAlign: 'center',
                  fontSize: '0.95rem',
                  fontWeight: 600,
                }}
              >
                {activeStory.caption}
              </div>
            )}

            {/* Story Views & Like Bar */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                insetInline: 0,
                zIndex: 4,
                padding: '0.65rem 1rem',
                background: 'rgba(1, 1, 24, 0.85)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
              }}
            >
              <div style={{ fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Eye size={14} color="var(--brand-lime)" />
                <span>{activeStory.views_count || 0} views</span>
                {activeStory.viewers?.length > 0 && (
                  <span style={{ opacity: 0.78, fontSize: '0.72rem' }}>
                    ({activeStory.viewers.slice(0, 3).join(', ')}{activeStory.viewers.length > 3 ? '…' : ''})
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => likeStoryMutation.mutate(activeStory.id)}
                style={{
                  border: 'none',
                  background: activeStory.user_liked ? 'var(--brand-lime)' : 'rgba(255,255,255,0.16)',
                  color: '#ffffff',
                  borderRadius: '999px',
                  padding: '0.3rem 0.75rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <Heart size={14} fill={activeStory.user_liked ? '#ffffff' : 'none'} />
                <span>{activeStory.likes_count || 0}</span>
              </button>
            </div>

            {viewerIndex > 0 && (
              <button
                type="button"
                onClick={() => setViewerIndex((i) => i - 1)}
                style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', borderRadius: '50%', width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <ChevronLeft size={18} />
              </button>
            )}
            {viewerIndex < stories.length - 1 && (
              <button
                type="button"
                onClick={() => setViewerIndex((i) => i + 1)}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', border: 'none', color: '#fff', borderRadius: '50%', width: 36, height: 36, display: 'grid', placeItems: 'center', cursor: 'pointer' }}
              >
                <ChevronRight size={18} />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
