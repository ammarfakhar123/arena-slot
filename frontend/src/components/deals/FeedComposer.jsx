import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart2, Film, Image as ImageIcon, MessageSquareText, Plus, Send, Upload } from 'lucide-react';
import { chatApi } from '../../services/arenaApi';

const FORMAT_TABS = [
  { key: 'text', label: 'Text', icon: MessageSquareText },
  { key: 'photo', label: 'Photo', icon: ImageIcon },
  { key: 'reel', label: 'Reel / Video', icon: Film },
  { key: 'poll', label: 'Poll', icon: BarChart2 },
];

export default function FeedComposer({ userRole, availableGrounds = [], isPending, onSubmitPost }) {
  const [postFormat, setPostFormat] = useState('text');
  const [caption, setCaption] = useState('');
  const [taggedGroundId, setTaggedGroundId] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  const mentionMatch = caption.match(/(?:^|\s)@([A-Za-z0-9_ ]{0,24})$/);
  const mentionQuery = mentionMatch ? mentionMatch[1].trim().toLowerCase() : null;

  const { data: people = [] } = useQuery({
    queryKey: ['mention-people', mentionQuery],
    queryFn: () => chatApi.searchPeople(mentionQuery || ''),
    enabled: mentionQuery !== null,
  });

  const mentionSuggestions =
    mentionQuery === null
      ? []
      : [
          ...people.slice(0, 5).map((u) => ({
            type: 'user',
            id: `u-${u.id}`,
            label: u.name,
            sub: u.role?.replace('_', ' '),
          })),
          ...availableGrounds
            .filter((g) => !mentionQuery || g.name.toLowerCase().includes(mentionQuery))
            .slice(0, 4)
            .map((g) => ({
              type: 'ground',
              id: `g-${g.id}`,
              groundId: g.id,
              label: g.name,
              sub: `Ground · ${g.city}`,
            })),
        ];

  const handleSelectMention = (item) => {
    const replaced = caption.replace(/(^|\s)@([A-Za-z0-9_ ]{0,24})$/, `$1@${item.label} `);
    setCaption(replaced);
    if (item.type === 'ground' && item.groundId) {
      setTaggedGroundId(String(item.groundId));
    }
  };

  const resetForm = () => {
    setCaption('');
    setTaggedGroundId('');
    setMediaFile(null);
    setPreviewUrl('');
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setPollQuestion('');
    setPollOptions(['', '']);
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMediaFile(file);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const isImageFile = mediaFile && mediaFile.type.startsWith('image/');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mediaFile) {
      const fd = new FormData();
      fd.append('post_format', postFormat);
      fd.append('caption', caption);
      if (taggedGroundId) fd.append('ground', taggedGroundId);

      if (isImageFile && (zoom !== 1 || offsetX !== 0 || offsetY !== 0)) {
        const img = new Image();
        img.src = previewUrl;
        await new Promise((res, rej) => {
          img.onload = res;
          img.onerror = rej;
        });
        const w = 800;
        const h = 600;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        const baseScale = Math.max(w / img.width, h / img.height) * zoom;
        const drawW = img.width * baseScale;
        const drawH = img.height * baseScale;
        const dx = (w - drawW) / 2 + (offsetX / 100) * (w * 0.45);
        const dy = (h - drawH) / 2 + (offsetY / 100) * (h * 0.45);
        ctx.fillStyle = '#010120';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, dx, dy, drawW, drawH);
        const blob = await new Promise((res) => canvas.toBlob(res, 'image/png', 0.92));
        fd.append('media_file', blob, 'post-photo.png');
      } else {
        fd.append('media_file', mediaFile);
      }

      if (postFormat === 'poll') {
        fd.append('poll_question', pollQuestion);
        fd.append('poll_options', JSON.stringify(pollOptions.filter((o) => o.trim())));
      }
      onSubmitPost(fd, resetForm);
    } else {
      onSubmitPost(
        {
          post_format: postFormat,
          caption,
          ...(taggedGroundId ? { ground: Number(taggedGroundId) } : {}),
          ...(postFormat === 'poll'
            ? {
                poll_question: pollQuestion,
                poll_options: pollOptions.map((o) => o.trim()).filter(Boolean),
              }
            : {}),
        },
        resetForm
      );
    }
  };

  const roleLabel = userRole === 'ground_owner' ? 'Ground Owner' : userRole === 'host' ? 'Host' : 'Player';

  return (
    <form onSubmit={handleSubmit} className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.9rem', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>
          Share to Community Feed ({roleLabel})
        </strong>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {FORMAT_TABS.map((fmt) => {
            const Icon = fmt.icon;
            return (
              <button
                key={fmt.key}
                type="button"
                className={`btn btn-sm ${postFormat === fmt.key ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => {
                  setPostFormat(fmt.key);
                  setMediaFile(null);
                  setPreviewUrl('');
                }}
              >
                <Icon size={14} /> {fmt.label}
              </button>
            );
          })}
        </div>
      </div>

      {postFormat === 'poll' && (
        <div style={{ display: 'grid', gap: '0.6rem' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Ask a poll question (e.g., Best night slot for Futsal tournament?)"
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
            required
          />
          {pollOptions.map((opt, idx) => (
            <input
              key={idx}
              type="text"
              className="form-control"
              placeholder={`Option ${idx + 1}`}
              value={opt}
              onChange={(e) => {
                const next = [...pollOptions];
                next[idx] = e.target.value;
                setPollOptions(next);
              }}
              required={idx < 2}
            />
          ))}
          {pollOptions.length < 5 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ width: 'fit-content' }}
              onClick={() => setPollOptions((opts) => [...opts, ''])}
            >
              <Plus size={14} /> Add Option
            </button>
          )}
        </div>
      )}

      {(postFormat === 'photo' || postFormat === 'reel') && (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <label
            style={{
              border: '2px dashed var(--border-strong)',
              borderRadius: '10px',
              padding: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              background: 'var(--bg-secondary)',
              fontWeight: 600,
              fontSize: '0.86rem',
              color: 'var(--brand-navy)',
            }}
          >
            <Upload size={16} color="var(--brand-lime)" />
            <span>{mediaFile ? mediaFile.name : `Upload ${postFormat === 'reel' ? 'Video / Reel' : 'Photo'} from Device`}</span>
            <input
              type="file"
              hidden
              accept={postFormat === 'reel' ? 'video/*,image/*' : 'image/*'}
              onChange={handleFilePick}
            />
          </label>

          {previewUrl && isImageFile && (
            <div style={{ display: 'grid', gap: '0.6rem', background: 'var(--bg-secondary)', padding: '0.85rem', borderRadius: '10px' }}>
              <div style={{ width: '100%', height: 260, overflow: 'hidden', borderRadius: '8px', background: '#010120' }}>
                <img
                  src={previewUrl}
                  alt="Post preview"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: `scale(${zoom}) translate(${offsetX * 0.45}%, ${offsetY * 0.45}%)`,
                    transformOrigin: 'center center',
                  }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.6rem' }}>
                <label style={{ fontSize: '0.76rem', fontWeight: 600, display: 'grid', gap: 2 }}>
                  Zoom ({zoom.toFixed(1)}x)
                  <input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
                </label>
                <label style={{ fontSize: '0.76rem', fontWeight: 600, display: 'grid', gap: 2 }}>
                  Horizontal
                  <input type="range" min="-50" max="50" step="1" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
                </label>
                <label style={{ fontSize: '0.76rem', fontWeight: 600, display: 'grid', gap: 2 }}>
                  Vertical
                  <input type="range" min="-50" max="50" step="1" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
                </label>
              </div>
            </div>
          )}

          {previewUrl && !isImageFile && (
            <video src={previewUrl} controls style={{ width: '100%', maxHeight: 280, borderRadius: '10px', background: '#010120' }} />
          )}
        </div>
      )}

      <div style={{ position: 'relative' }}>
        <textarea
          className="form-control"
          rows={2}
          placeholder={
            postFormat === 'reel'
              ? 'Write a caption or type @ to tag any user or ground...'
              : 'Write a caption, match invite, or type @ to tag any user or ground...'
          }
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          required={postFormat === 'text'}
        />

        {mentionSuggestions.length > 0 && (
          <div
            className="surface-card"
            style={{
              position: 'absolute',
              top: 'calc(100% + 4px)',
              left: 0,
              right: 0,
              zIndex: 50,
              maxHeight: 200,
              overflowY: 'auto',
              padding: '0.35rem',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            {mentionSuggestions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMention(m)}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.45rem 0.65rem',
                  border: 'none',
                  background: 'transparent',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.84rem',
                }}
              >
                <strong style={{ color: 'var(--brand-navy)' }}>@{m.label}</strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {m.sub}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
          Tip: Type <strong>@</strong> in your caption to tag any Player, Owner, or Ground.
        </span>

        <button type="submit" className="btn btn-primary" disabled={isPending}>
          <Send size={15} /> {isPending ? 'Posting...' : 'Post to Feed'}
        </button>
      </div>
    </form>
  );
}
