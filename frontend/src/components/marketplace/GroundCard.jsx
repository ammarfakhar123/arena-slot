import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Heart, MapPin, Star } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import VerifiedBadge from '../ui/VerifiedBadge';
import fallbackStadiumImg from '../../assets/images/hero-stadium-bg.jpg';

const FALLBACK_BG = fallbackStadiumImg;

export default function GroundCard({ ground, onToggleFollow = null, followPending = false }) {
  const [imgError, setImgError] = useState(false);
  const primaryImage = ground.images?.[0]?.resolved_url || ground.images?.[0]?.image_url;
  const imgSrc = !imgError && primaryImage ? primaryImage : FALLBACK_BG;

  return (
    <article
      className="surface-card ds-ground-card"
      style={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', aspectRatio: '16 / 10', background: '#010120', overflow: 'hidden' }}>
        <Link to={`/grounds/${ground.id}`} style={{ display: 'block', height: '100%' }}>
          <img
            src={imgSrc}
            alt={`${ground.name} in ${ground.area}, ${ground.city}`}
            onError={() => setImgError(true)}
            loading="lazy"
            className="ds-ground-card-img"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </Link>

        <span
          style={{
            position: 'absolute',
            top: '0.65rem',
            left: '0.65rem',
            background: 'rgba(1, 1, 32, 0.86)',
            color: '#ffffff',
            fontSize: '0.7rem',
            fontWeight: 700,
            padding: '0.22rem 0.55rem',
            borderRadius: '6px',
            textTransform: 'capitalize',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
          }}
        >
          <Building2 size={11} color="var(--brand-lime)" />
          {ground.venue_type}
        </span>

        {onToggleFollow && (
          <button
            type="button"
            disabled={followPending}
            aria-label={ground.is_followed ? `Unfollow ${ground.name}` : `Follow ${ground.name}`}
            onClick={(e) => {
              e.preventDefault();
              onToggleFollow(ground.id);
            }}
            style={{
              position: 'absolute',
              top: '0.65rem',
              right: '0.65rem',
              width: 32,
              height: 32,
              borderRadius: '8px',
              border: ground.is_followed ? '1px solid var(--brand-lime)' : '1px solid rgba(255,255,255,0.45)',
              background: ground.is_followed ? 'var(--brand-lime)' : 'rgba(1, 1, 32, 0.35)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <Heart size={16} fill={ground.is_followed ? '#ffffff' : 'none'} color="#ffffff" />
          </button>
        )}
      </div>

      <div style={{ padding: '0.9rem 1rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.4rem' }}>
          <Link to={`/grounds/${ground.id}`} style={{ textDecoration: 'none', minWidth: 0, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <h3
              style={{
                margin: 0,
                fontSize: '0.98rem',
                fontWeight: 700,
                color: 'var(--brand-navy)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {ground.name}
            </h3>
            <VerifiedBadge badge={ground.verified_badge} size={15} />
          </Link>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.22rem',
              fontSize: '0.76rem',
              fontWeight: 700,
              color: '#067647',
              background: '#ecfdf3',
              padding: '0.18rem 0.45rem',
              borderRadius: '6px',
              flexShrink: 0,
            }}
          >
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            {Number(ground.average_rating || 0).toFixed(1)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', minWidth: 0 }}>
            <MapPin size={13} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {ground.area}, {ground.city}
            </span>
          </span>
          {ground.owner_id && (
            <Link
              to={`/u/${ground.owner_id}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'none', color: 'var(--text-secondary)', flexShrink: 0 }}
              title={`Managed by ${ground.owner_name}`}
            >
              {ground.owner_avatar && (
                <img
                  src={ground.owner_avatar}
                  alt={ground.owner_name}
                  style={{ width: 20, height: 20, borderRadius: '50%', objectFit: 'cover' }}
                />
              )}
              <span style={{ fontSize: '0.73rem', fontWeight: 600 }}>{ground.owner_name}</span>
              <VerifiedBadge badge={ground.owner_badge} size={12} />
            </Link>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
          {(ground.ground_sports || []).slice(0, 3).map((gs) => (
            <span
              key={gs.id}
              style={{
                fontSize: '0.71rem',
                fontWeight: 600,
                padding: '0.16rem 0.48rem',
                borderRadius: '5px',
                background: 'var(--brand-lime-soft)',
                color: 'var(--brand-navy)',
                border: '1px solid var(--brand-lime-border)',
              }}
            >
              {gs.sport_name}
            </span>
          ))}
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--border-neutral)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
          }}
        >
          <div>
            <strong style={{ fontSize: '0.98rem', color: 'var(--brand-navy)' }}>
              {ground.starting_price ? formatPKR(ground.starting_price) : 'Price on select'}
            </strong>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}> / hr</span>
          </div>
          <Link to={`/grounds/${ground.id}`} className="btn btn-primary btn-sm" style={{ minHeight: 34, padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}>
            Book Now
          </Link>
        </div>
      </div>
    </article>
  );
}
