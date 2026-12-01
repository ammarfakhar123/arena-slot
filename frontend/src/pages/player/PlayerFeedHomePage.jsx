import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, CalendarCheck, Compass, Film, Flame, Heart, LayoutDashboard, LogOut, MessageSquare, Tag, User } from 'lucide-react';
import { dealsApi, followsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDashboardRouteForRole } from '../../utils/format';
import FeedComposer from '../../components/deals/FeedComposer';
import FeedPostCard from '../../components/deals/FeedPostCard';
import StoriesBar from '../../components/deals/StoriesBar';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function PlayerFeedHomePage() {
  const { user, logout } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [feedFilter, setFeedFilter] = useState('all');

  const isPlayer = user?.role === 'player';
  const portalRoute = getDashboardRouteForRole(user?.role);

  const { data: groundsRes } = useQuery({
    queryKey: ['feed-ground-options', user?.role],
    queryFn: () =>
      user?.role === 'ground_owner' || user?.role === 'host'
        ? groundsApi.listMyGrounds()
        : groundsApi.searchGrounds({ page_size: 40 }),
  });
  const availableGrounds = Array.isArray(groundsRes) ? groundsRes : groundsRes?.results || [];

  const { data: followedGrounds = [] } = useQuery({
    queryKey: ['followed-grounds'],
    queryFn: followsApi.listFollowedGrounds,
    enabled: isPlayer,
  });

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

  const reelsStrip = feedPosts.filter((p) => p.post_format === 'reel' || p.post_format === 'photo').slice(0, 6);

  const createFeedMutation = useMutation({
    mutationFn: ({ payload }) => dealsApi.createFeedPost(payload),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
      pushToast('Posted to your Feed!', 'success');
    },
    onError: () => pushToast('Could not publish post.', 'error'),
  });

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, optionIndex }) => dealsApi.voteFeedPoll(id, optionIndex),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, text }) => dealsApi.commentFeedPost(id, text),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
    },
  });

  const reshareMutation = useMutation({
    mutationFn: (id) => dealsApi.shareFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post reshared to your feed!', 'success');
    },
  });

  const deleteFeedMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post deleted.', 'success');
    },
  });

  const handleCopyShare = (item) => {
    const shareUrl = `${window.location.origin}/deals`;
    navigator.clipboard?.writeText(shareUrl);
    pushToast(`Copied link to ${item.author_name}'s post!`, 'success');
  };

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: 'calc(100vh - 72px)', paddingBlock: '1.25rem 3.5rem' }}>
      <div className="container as-feed-layout">
        {/* Mobile Quick Links Bar */}
        <div className="as-mobile-only">
          <Link to="/profile" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
            <User size={13} /> Profile
          </Link>
          {(user?.role === 'ground_owner' || user?.role === 'host' || user?.role === 'admin') && (
            <Link to={portalRoute} className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
              <LayoutDashboard size={13} /> Portal
            </Link>
          )}
          <Link to="/messages" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
            <MessageSquare size={13} /> Chats
          </Link>
          {isPlayer && (
            <>
              <Link to="/grounds" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
                <Compass size={13} /> Grounds
              </Link>
              <Link to="/player/bookings" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
                <CalendarCheck size={13} /> Bookings
              </Link>
            </>
          )}
        </div>
        {/* Left Sidebar: Profile & Navigation */}
        <aside className="as-desktop-only" style={{ display: 'grid', gap: '1rem', position: 'sticky', top: '90px' }}>
          <div className="surface-card" style={{ padding: '1.2rem', display: 'grid', gap: '0.75rem' }}>
            <Link
              to="/profile"
              style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', textDecoration: 'none' }}
            >
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.name}
                  style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <span
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    background: 'var(--brand-lime)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    flexShrink: 0,
                  }}
                >
                  {user?.name?.[0]?.toUpperCase() || 'P'}
                </span>
              )}
              <div style={{ minWidth: 0 }}>
                <strong style={{ display: 'block', color: 'var(--brand-navy)', fontSize: '0.96rem' }}>{user?.name}</strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {user?.role?.replace('_', ' ')} · View Profile →
                </span>
              </div>
            </Link>

            <div style={{ display: 'grid', gap: '0.35rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-neutral)' }}>
              {(user?.role === 'ground_owner' || user?.role === 'host') && (
                <Link
                  to={portalRoute}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.55rem 0.6rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    background: 'var(--brand-lime-soft)',
                    color: 'var(--brand-navy)',
                  }}
                >
                  <LayoutDashboard size={16} color="var(--brand-lime)" />
                  <span>{user.role === 'ground_owner' ? 'Open Owner Portal' : 'Open Host Portal'}</span>
                </Link>
              )}
              {[
                { to: '/profile', label: 'My Profile & Groups', icon: User },
                { to: '/grounds', label: 'Explore & Book Grounds', icon: Compass },
                ...(isPlayer
                  ? [
                      { to: '/player/bookings', label: 'My Bookings', icon: CalendarCheck },
                      { to: '/player/followed', label: 'Followed Grounds', icon: Heart },
                      { to: '/player/messages', label: 'Messages & Coupons', icon: MessageSquare },
                    ]
                  : []),
                { to: '/deals', label: 'Deals & Loyalty Hub', icon: Tag },
              ].map((nav) => {
                const Icon = nav.icon;
                return (
                  <Link
                    key={nav.to}
                    to={nav.to}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.5rem 0.6rem',
                      borderRadius: '8px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: 'var(--brand-navy)',
                    }}
                  >
                    <Icon size={16} color="var(--brand-lime)" />
                    <span>{nav.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/login');
                }}
                style={{
                  marginTop: '0.35rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.5rem 0.6rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  color: 'var(--error-text)',
                  background: 'transparent',
                  border: 'none',
                  borderTop: '1px solid var(--border-neutral)',
                  paddingTop: '0.75rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Center: Facebook-style Stories + Composer + Community Feed */}
        <main style={{ display: 'grid', gap: '1.15rem', minWidth: 0 }}>
          <StoriesBar />

          <FeedComposer
            userRole={user?.role}
            availableGrounds={availableGrounds}
            isPending={createFeedMutation.isPending}
            onSubmitPost={(payload, onDone) => createFeedMutation.mutate({ payload, onDone })}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            {[
              { key: 'all', label: 'All Feed' },
              { key: 'ground_owner', label: 'Ground Owners' },
              { key: 'player', label: 'Players' },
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

          {loadingFeed ? (
            <LoadingSkeleton height={240} />
          ) : displayedFeed.length === 0 ? (
            <EmptyState title="No Feed posts yet" description="Post a match invite, highlight reel, or poll above!" />
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {displayedFeed.map((item) => (
                <FeedPostCard
                  key={item.id}
                  item={item}
                  currentUserId={user?.id}
                  onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
                  onVote={(id, optionIndex) => voteMutation.mutate({ id, optionIndex })}
                  onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
                  onReshare={(id) => reshareMutation.mutate(id)}
                  onCopyShare={handleCopyShare}
                  onDelete={(id) => deleteFeedMutation.mutate(id)}
                />
              ))}
            </div>
          )}
        </main>

        {/* Right Sidebar: Offers, Loyalty & Followed Grounds */}
        <aside className="as-desktop-only" style={{ display: 'grid', gap: '1rem', position: 'sticky', top: '90px' }}>
          <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.65rem', background: '#010120', color: '#ffffff' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--brand-lime)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Flame size={13} /> EXCLUSIVE MEMBER DEALS
            </span>
            <strong style={{ fontSize: '0.96rem' }}>Book 2 Hours, Get 1 Hour FREE</strong>
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#cbd5e1' }}>
              Plus 15 bookings at the same ground unlocks 1 FREE session automatically!
            </p>
            <Link to="/grounds" className="btn btn-primary btn-sm">
              Book a Ground <ArrowRight size={14} />
            </Link>
          </div>

          <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.65rem' }}>
            <strong style={{ fontSize: '0.92rem', color: 'var(--brand-navy)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Award size={15} color="var(--brand-lime)" /> Followed Grounds ({followedGrounds.length})
            </strong>
            {followedGrounds.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Follow your favorite arenas to track your 15+1 loyalty reward.
              </p>
            ) : (
              followedGrounds.slice(0, 5).map((g) => (
                <Link
                  key={g.id}
                  to={`/grounds/${g.id}`}
                  style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brand-navy)', paddingBlock: '0.25rem', borderBottom: '1px solid var(--border-neutral)' }}
                >
                  {g.name} <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>({g.city})</span>
                </Link>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
