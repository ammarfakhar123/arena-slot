import { useState } from 'react';
import { BarChart2, Film, Image as ImageIcon, MessageSquareText, Plus, Send } from 'lucide-react';

const FORMAT_TABS = [
  { key: 'text', label: 'Text', icon: MessageSquareText },
  { key: 'photo', label: 'Photo', icon: ImageIcon },
  { key: 'reel', label: 'Reel / Video', icon: Film },
  { key: 'poll', label: 'Poll', icon: BarChart2 },
];

export default function FeedComposer({ userRole, availableGrounds = [], isPending, onSubmitPost }) {
  const [postFormat, setPostFormat] = useState('text');
  const [caption, setCaption] = useState('');
  const [groundId, setGroundId] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  const resetForm = () => {
    setCaption('');
    setMediaUrl('');
    setMediaFile(null);
    setPollQuestion('');
    setPollOptions(['', '']);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mediaFile) {
      const fd = new FormData();
      fd.append('post_format', postFormat);
      fd.append('caption', caption);
      if (groundId) fd.append('ground', groundId);
      if (mediaUrl) fd.append('media_url', mediaUrl);
      fd.append('media_file', mediaFile);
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
          ...(groundId ? { ground: Number(groundId) } : {}),
          ...(mediaUrl ? { media_url: mediaUrl } : {}),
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
    <form onSubmit={handleSubmit} className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.9rem' }}>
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
                onClick={() => setPostFormat(fmt.key)}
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

      <textarea
        className="form-control"
        rows={2}
        placeholder={
          postFormat === 'reel'
            ? 'Describe your match highlight or venue reel...'
            : 'Write an update, match invite, or ground announcement...'
        }
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        required={postFormat === 'text'}
      />

      {(postFormat === 'photo' || postFormat === 'reel') && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          <input
            type="url"
            className="form-control"
            placeholder={postFormat === 'reel' ? 'Paste Reel/Video URL (MP4 or YouTube)' : 'Paste Image URL'}
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
          />
          <input
            type="file"
            className="form-control"
            accept={postFormat === 'reel' ? 'video/*,image/*' : 'image/*'}
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
          />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <select
          aria-label="Tag a ground"
          className="form-control"
          style={{ width: 'auto', minWidth: 220 }}
          value={groundId}
          onChange={(e) => setGroundId(e.target.value)}
        >
          <option value="">Tag Ground (Optional)</option>
          {availableGrounds.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} ({g.city})
            </option>
          ))}
        </select>

        <button type="submit" className="btn btn-primary" disabled={isPending}>
          <Send size={15} /> {isPending ? 'Posting...' : 'Post to Feed'}
        </button>
      </div>
    </form>
  );
}
