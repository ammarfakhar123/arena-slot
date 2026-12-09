import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import GroundCard from '../../components/marketplace/GroundCard';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { GroundGridSkeleton } from '../../components/ui/LoadingSkeleton';

export default function FollowedGroundsGridSection({
  grounds,
  bookingsCountByGround,
  isLoading,
  isError,
  onRetry,
  onToggleFollow,
  followPending,
}) {
  return (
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
        <ErrorState onRetry={onRetry} />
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
                  onToggleFollow={onToggleFollow}
                  followPending={followPending}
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
  );
}
