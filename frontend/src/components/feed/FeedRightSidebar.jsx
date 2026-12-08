import { Link } from 'react-router-dom';
import { ArrowRight, Award, Flame } from 'lucide-react';

export default function FeedRightSidebar({ followedGrounds }) {
  return (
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
  );
}
