import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Award, Heart, Tag } from 'lucide-react';
import { bookingsApi, followsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import GroundCard from '../../components/marketplace/GroundCard';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { GroundGridSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatDateShort } from '../../utils/format';

export default function FollowedGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data: grounds = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['followed-grounds'],
    queryFn: followsApi.listFollowedGrounds,
  });

  const { data: myBookings = [] } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingsApi.listMyBookings(),
  });

  const { data: feed = [] } = useQuery({
    queryKey: ['followed-deals-feed'],
    queryFn: followsApi.listFollowedFeed,
  });

  const toggleMutation = useMutation({
    mutationFn: (groundId) => followsApi.toggleFollow(groundId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['followed-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['followed-deals-feed'] });
      pushToast('Updated followed grounds.', 'success');
    },
  });

  const bookingsCountByGround = myBookings.reduce((acc, b) => {
    if (b.status === 'confirmed' || b.status === 'completed') {
      acc[b.ground] = (acc[b.ground] || 0) + 1;
    }
    return acc;
  }, {});

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem', display: 'grid', gap: '2.5rem' }}>
      {/* 15+1 Loyalty Reward Banner */}
      <div
        className="surface-card"
        style={{
          padding: '1.25rem 1.5rem',
          background: 'var(--brand-navy)',
          color: '#ffffff',
          borderLeft: '5px solid var(--brand-lime)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <span style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(137,198,1,0.18)', display: 'grid', placeItems: 'center', color: 'var(--brand-lime)' }}>
            <Award size={22} />
          </span>
          <div>
            <strong style={{ fontSize: '1.05rem', display: 'block' }}>
              15 + 1 Loyalty Reward — Book 15 Times at the Same Ground, Get 1 Session FREE!
            </strong>
            <span style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
              Follow your favorite venue below to track your 15-booking milestone and never miss their deals.
            </span>
          </div>
        </div>
        <Link to="/grounds" className="btn btn-primary btn-sm">
          Book &amp; Earn
        </Link>
      </div>

      <div>
        <div className="section-header" style={{ marginBottom: '1.25rem' }}>
          <div>
            <span className="section-eyebrow">Your Saved Venues</span>
            <h1 className="section-title">Followed Grounds</h1>
          </div>
          <Link to="/grounds" className="btn btn-outline btn-sm">
            Discover More Grounds
          </Link>
        </div>

        {isLoading ? (
          <GroundGridSkeleton count={3} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : grounds.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="You have not followed any grounds yet"
            description="Follow your favourite courts and arenas to track their schedule updates, deals, and 15+1 loyalty progress."
            action={
              <Link to="/grounds" className="btn btn-primary">
                Explore Grounds
              </Link>
            }
          />
        ) : (
          <div className="grounds-grid-4">
            {grounds.map((g) => {
              const count = bookingsCountByGround[g.id] || 0;
              const progress = count % 15;
              return (
                <div key={g.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <GroundCard
                    ground={g}
                    onToggleFollow={(id) => toggleMutation.mutate(id)}
                    followPending={toggleMutation.isPending}
                  />
                  <div className="surface-card" style={{ padding: '0.6rem 0.85rem', fontSize: '0.78rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem', fontWeight: 700, color: 'var(--brand-navy)' }}>
                      <span>Loyalty Progress</span>
                      <span>{progress} / 15 Bookings</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: 'var(--bg-tertiary)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(progress / 15) * 100}%`, background: 'var(--brand-lime)' }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {feed.length > 0 && (
        <section>
          <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Deals &amp; Updates from Followed Grounds</h2>
          <div className="deals-grid">
            {feed.map((post) => (
              <Link key={post.id} to={`/grounds/${post.ground}`} className="surface-card" style={{ padding: '1.1rem', display: 'grid', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  <span style={{ fontWeight: 700, color: 'var(--brand-navy)' }}>
                    <Tag size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                    {post.promo_badge || post.post_type}
                  </span>
                  <span>{formatDateShort(post.created_at)}</span>
                </div>
                <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>{post.title}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{post.ground_name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
