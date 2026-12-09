import { Link } from 'react-router-dom';
import { Building2, Heart, MapPin, Share2, Star, Users } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import VerifiedBadge from '../../components/ui/VerifiedBadge';

export default function GroundHeaderBanner({
  ground,
  startingPrice,
  onShare,
  onToggleFollow,
  followPending,
}) {
  return (
    <div style={{ background: '#ffffff', borderBottom: '1px solid var(--border-neutral)', marginTop: '1.25rem' }}>
      <div className="container" style={{ paddingBlock: '1.5rem', display: 'grid', gap: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
              <h1 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.2rem)', margin: 0 }}>{ground.name}</h1>
              <VerifiedBadge badge={ground.verified_badge} size={22} />
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.92rem' }}>
              <MapPin size={15} color="var(--brand-lime-active)" />
              {ground.address} ({ground.area}, {ground.city})
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={onShare}>
              <Share2 size={15} /> Share
            </button>
            <button
              type="button"
              className={`btn ${ground.is_followed ? 'btn-primary' : 'btn-outline'} btn-sm`}
              disabled={followPending}
              onClick={onToggleFollow}
            >
              <Heart size={15} fill={ground.is_followed ? 'var(--brand-navy)' : 'none'} />
              {ground.is_followed ? 'Following' : 'Add to Favourite'}
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.4rem 0.75rem',
                borderRadius: '10px',
                border: '1px solid var(--border-neutral)',
                background: 'var(--bg-secondary)',
              }}
            >
              <span
                style={{
                  background: '#16a34a',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                  padding: '0.25rem 0.55rem',
                  borderRadius: '6px',
                }}
              >
                {Number(ground.average_rating || 0).toFixed(1)}
              </span>
              <div>
                <div style={{ display: 'flex', gap: '0.1rem' }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={12} fill="#f59e0b" color="#f59e0b" />
                  ))}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {ground.review_count || 0} Reviews
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-neutral)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'var(--brand-lime-soft)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Building2 size={18} color="var(--brand-navy)" />
              </span>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Venue Type</span>
                <strong style={{ fontSize: '0.9rem', textTransform: 'capitalize' }}>{ground.venue_type}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'var(--bg-secondary)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Users size={18} color="var(--brand-navy)" />
              </span>
              <div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Community</span>
                <strong style={{ fontSize: '0.9rem' }}>{ground.followers_count || 0} Followers</strong>
              </div>
            </div>

            {ground.owner_id && (
              <Link
                to={`/u/${ground.owner_id}`}
                style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', textDecoration: 'none', color: 'inherit' }}
              >
                {ground.owner_avatar ? (
                  <img
                    src={ground.owner_avatar}
                    alt={ground.owner_name}
                    style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-neutral)' }}
                  />
                ) : (
                  <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--brand-navy)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}>
                    {ground.owner_name?.[0]?.toUpperCase() || 'O'}
                  </span>
                )}
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Ground Owner</span>
                  <strong style={{ fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    {ground.owner_name}
                    <VerifiedBadge badge={ground.owner_badge} size={14} />
                  </strong>
                </div>
              </Link>
            )}
          </div>

          <div>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginRight: '0.5rem' }}>
              Starts From :
            </span>
            <strong style={{ fontSize: '1.35rem', color: '#16a34a' }}>
              {startingPrice ? formatPKR(startingPrice) : 'Select sport'}
            </strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}> / hr</span>
          </div>
        </div>
      </div>
    </div>
  );
}
