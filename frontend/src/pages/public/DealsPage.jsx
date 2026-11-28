import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart2,
  Film,
  Flame,
  Gift,
  Heart,
  Image as ImageIcon,
  MessageSquareText,
  Plus,
  Send,
  Tag,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { dealsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FilterBar from '../../components/home/FilterBar';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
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

export default function DealsPage() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [sectionTab, setSectionTab] = useState('feed'); // 'feed' | 'deals'
  const [feedFilter, setFeedFilter] = useState('all'); // 'all' | 'ground_owner' | 'player' | 'media' | 'poll'

  // Deals filters
  const [postType, setPostType] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  // Feed Composer state
  const [postFormat, setPostFormat] = useState('text'); // 'text' | 'photo' | 'reel' | 'poll'
  const [caption, setCaption] = useState('');
  const [groundId, setGroundId] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  const { data: sports = [] } = useQuery({ queryKey: ['sports'], queryFn: groundsApi.listSports });
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: groundsApi.listLocations });

  const { data: groundsRes } = useQuery({
    queryKey: ['feed-ground-options', user?.role],
    queryFn: () =>
      user?.role === 'ground_owner' || user?.role === 'host'
        ? groundsApi.listMyGrounds()
        : groundsApi.searchGrounds({ page_size: 40 }),
  });
  const availableGrounds = Array.isArray(groundsRes) ? groundsRes : groundsRes?.results || [];

  const { data: feedPosts = [], isLoading: loadingFeed } = useQuery({
    queryKey: ['community-feed', feedFilter],
    queryFn: () => {
      const params = {};
      if (feedFilter === 'ground_owner') params.author_role = 'ground_owner';
      if (feedFilter === 'player') params.author_role = 'player';
      if (feedFilter === 'poll') params.post_format = 'poll';
      return dealsApi.listFeed(params);
    },
  });

  const displayedFeed =
    feedFilter === 'media'
      ? feedPosts.filter((p) => p.post_format === 'reel' || p.post_format === 'photo')
      : feedPosts;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['all-public-deals', postType],
    queryFn: () => dealsApi.listPublicDeals({ page_size: 24, ...(postType ? { post_type: postType } : {}) }),
  });

  const rawPosts = data?.results || [];
  const posts = cityFilter ? rawPosts.filter((p) => p.ground_city === cityFilter) : rawPosts;
  const cities = locations?.cities || ['Rawalpindi', 'Islamabad', 'Lahore', 'Peshawar', 'Karachi'];

  const createFeedMutation = useMutation({
    mutationFn: (payload) => dealsApi.createFeedPost(payload),
    onSuccess: () => {
      setCaption('');
      setMediaUrl('');
      setMediaFile(null);
      setPollQuestion('');
      setPollOptions(['', '']);
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
      pushToast('Posted to ArenaSlot Feed!', 'success');
    },
    onError: (err) => {
      const detail = err?.response?.data;
      const msg =
        (typeof detail === 'object' && Object.values(detail).flat()[0]) ||
        'Could not publish post. Check your inputs.';
      pushToast(String(msg), 'error');
    },
  });

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, optionIndex }) => dealsApi.voteFeedPoll(id, optionIndex),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const deleteFeedMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post deleted.', 'success');
    },
  });

  const handleCreatePost = (e) => {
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
      createFeedMutation.mutate(fd);
    } else {
      createFeedMutation.mutate({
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
      });
    }
  };

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Members-Only ArenaSlot Hub</span>
          <h1 className="section-title">Feed, Ground Updates &amp; Hot Deals</h1>
          <p className="section-subtitle">
            Watch ground reels, vote on polls, share match updates, react to posts, and grab 2+1 &amp; loyalty deals.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${sectionTab === 'feed' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setSectionTab('feed')}
          >
            Feed (Posts, Reels &amp; Polls)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${sectionTab === 'deals' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setSectionTab('deals')}
          >
            Ground Deals &amp; Offers
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '1.75rem' }}>
        <FilterBar sports={sports} cities={cities} />
      </div>

      {sectionTab === 'feed' ? (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Feed Composer for Ground Owners & Players */}
          <form onSubmit={handleCreatePost} className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>
                Share to Community Feed ({user?.role === 'ground_owner' ? 'Ground Owner' : user?.role === 'host' ? 'Host' : 'Player'})
              </strong>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {[
                  { key: 'text', label: 'Text', icon: MessageSquareText },
                  { key: 'photo', label: 'Photo', icon: ImageIcon },
                  { key: 'reel', label: 'Reel / Video', icon: Film },
                  { key: 'poll', label: 'Poll', icon: BarChart2 },
                ].map((fmt) => {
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

            {postFormat === 'poll' ? (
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
            ) : null}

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

              <button type="submit" className="btn btn-primary" disabled={createFeedMutation.isPending}>
                <Send size={15} /> {createFeedMutation.isPending ? 'Posting...' : 'Post to Feed'}
              </button>
            </div>
          </form>

          {/* Feed Filter Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
            {[
              { key: 'all', label: 'All Feed' },
              { key: 'ground_owner', label: 'Ground Owner Posts' },
              { key: 'player', label: 'Player Posts' },
              { key: 'media', label: 'Reels & Photos' },
              { key: 'poll', label: 'Polls' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                className={`btn btn-sm ${feedFilter === f.key ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setFeedFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Feed Stream */}
          {loadingFeed ? (
            <LoadingSkeleton height={220} />
          ) : displayedFeed.length === 0 ? (
            <EmptyState
              title="No Feed posts yet"
              description="Be the first Ground Owner or Player to share a reel, update, or poll!"
            />
          ) : (
            <div style={{ display: 'grid', gap: '1.15rem' }}>
              {displayedFeed.map((item) => {
                const resolvedMedia = item.media_file_url || item.media_url;
                const ytEmbed = resolvedMedia ? getYoutubeEmbed(resolvedMedia) : null;
                const isVid = resolvedMedia && (item.post_format === 'reel' || isVideoUrl(resolvedMedia));

                return (
                  <article key={item.id} className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.85rem' }}>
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

                      {item.author === user?.id && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => deleteFeedMutation.mutate(item.id)}
                          aria-label="Delete post"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {item.caption && <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.55 }}>{item.caption}</p>}

                    {/* Photo / Reel Media */}
                    {resolvedMedia && (
                      <div style={{ borderRadius: '10px', overflow: 'hidden', background: '#010120', maxHeight: 420 }}>
                        {ytEmbed ? (
                          <iframe
                            src={ytEmbed}
                            title="ArenaSlot Reel"
                            style={{ width: '100%', height: 340, border: 0 }}
                            allowFullScreen
                          />
                        ) : isVid ? (
                          <video src={resolvedMedia} controls style={{ width: '100%', maxHeight: 400, display: 'block' }} />
                        ) : (
                          <img src={resolvedMedia} alt="Feed media" style={{ width: '100%', maxHeight: 400, objectFit: 'cover', display: 'block' }} />
                        )}
                      </div>
                    )}

                    {/* Interactive Poll */}
                    {item.post_format === 'poll' && item.poll_question && (
                      <div style={{ display: 'grid', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.9rem', borderRadius: '10px' }}>
                        <strong style={{ fontSize: '0.96rem', color: 'var(--brand-navy)' }}>{item.poll_question}</strong>
                        {(item.poll_results || []).map((opt) => {
                          const voted = item.user_vote_index === opt.index;
                          return (
                            <button
                              key={opt.index}
                              type="button"
                              onClick={() => voteMutation.mutate({ id: item.id, optionIndex: opt.index })}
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
                              <span style={{ position: 'relative', fontWeight: voted ? 700 : 500, fontSize: '0.88rem' }}>
                                {opt.label}
                              </span>
                              <span style={{ position: 'relative', fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-navy)' }}>
                                {opt.percent}% ({opt.votes})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Reactions Bar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', paddingTop: '0.4rem', borderTop: '1px solid var(--border-neutral)' }}>
                      {REACTIONS.map((r) => {
                        const active = item.user_reaction === r.key;
                        const count = item.reaction_counts?.[r.key] || 0;
                        return (
                          <button
                            key={r.key}
                            type="button"
                            onClick={() => reactMutation.mutate({ id: item.id, reactionType: r.key })}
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
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Highlight Promos */}
          <div className="ds-promo-deals-grid" style={{ marginBottom: '2rem' }}>
            <div className="ds-promo-deal-card ds-promo-deal-card--hot">
              <span className="ds-editorial-tag"><Flame size={12} /> 2+1 FREE DEAL</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Book 2 Hours, Get 1 Hour FREE</h3>
              <p style={{ margin: 0, fontSize: '0.84rem', opacity: 0.85 }}>Select up to 3 hours on eligible grounds or request a 2+1 coupon in owner chat.</p>
            </div>
            <div className="ds-promo-deal-card">
              <span className="ds-editorial-tag"><Award size={12} /> 15+1 LOYALTY</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>15 Bookings at Same Ground = 1 FREE</h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Follow your favorite venue and track your 15 bookings toward a free session.</p>
            </div>
            <div className="ds-promo-deal-card">
              <span className="ds-editorial-tag"><Gift size={12} /> NEGOTIATE</span>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Instant Owner Discount Coupons</h3>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Message Ground Owners directly and apply their coupon code on checkout.</p>
            </div>
          </div>

          {/* Deals-Specific Filter Strip */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            {[
              { value: '', label: 'All Posts' },
              { value: 'deal', label: 'Special Deals' },
              { value: 'update', label: 'Venue Updates' },
            ].map((tab) => (
              <button
                key={tab.value || 'all'}
                type="button"
                className={`btn btn-sm ${postType === tab.value ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setPostType(tab.value)}
              >
                {tab.label}
              </button>
            ))}

            <select
              aria-label="Filter deals by city"
              className="form-control"
              style={{ width: 'auto', minWidth: 160, marginLeft: 'auto' }}
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
            >
              <option value="">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <LoadingSkeleton height={220} />
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : posts.length === 0 ? (
            <EmptyState title="No deals or updates match this filter" description="Try another city or post type." />
          ) : (
            <div className="deals-grid">
              {posts.map((post) => (
                <article key={post.id} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      style={{
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '5px',
                        background: post.post_type === 'deal' ? 'var(--brand-lime-soft)' : 'var(--info-bg)',
                        color: post.post_type === 'deal' ? 'var(--brand-navy)' : 'var(--info-text)',
                      }}
                    >
                      <Tag size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                      {post.promo_badge || post.post_type}
                    </span>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {formatDateShort(post.created_at)}
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{post.title}</h2>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1 }}>
                    {post.content}
                  </p>
                  <div style={{ paddingTop: '0.6rem', borderTop: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {post.ground_name} ({post.ground_city})
                    </span>
                    <Link to={`/grounds/${post.ground}`} className="btn btn-primary btn-sm">
                      View Ground
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
