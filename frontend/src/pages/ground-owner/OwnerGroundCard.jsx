import { BadgeCheck, Edit3, Send, Upload, Users } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import VerifiedBadge from '../../components/ui/VerifiedBadge';

export default function OwnerGroundCard({ ground: g, onOpenPhotos, onOpenEdit, onSubmitReview, onOpenBlueTick }) {
  const thumb = g.images?.[0]?.resolved_url || g.images?.[0]?.image_url;

  return (
    <div
      className="surface-card"
      style={{
        padding: '1.15rem',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, auto))',
        gap: '1.25rem',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 190,
          aspectRatio: '16 / 10',
          borderRadius: '10px',
          overflow: 'hidden',
          background: 'var(--brand-navy)',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        {thumb ? (
          <img src={thumb} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: 'var(--brand-lime)', fontSize: '0.78rem', fontWeight: 700 }}>
            No Photo
          </div>
        )}
        <span
          style={{
            position: 'absolute',
            top: 6,
            left: 6,
            background: 'rgba(1, 1, 32, 0.85)',
            color: '#fff',
            fontSize: '0.68rem',
            fontWeight: 700,
            padding: '0.16rem 0.45rem',
            borderRadius: '5px',
            textTransform: 'capitalize',
          }}
        >
          {g.venue_type}
        </span>
      </div>

      <div style={{ display: 'grid', gap: '0.7rem', flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                {g.name}
                <VerifiedBadge badge={g.verified_badge} size={17} />
              </h2>
              <StatusBadge status={g.approval_status} />
            </div>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {g.address} ({g.area}, {g.city})
              {' · '}
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                <Users size={13} /> {g.followers_count || 0} followers
              </span>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {g.verified_badge !== 'blue' && onOpenBlueTick && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ borderColor: '#38bdf8', color: '#0369a1' }}
                onClick={() => onOpenBlueTick(g)}
              >
                <BadgeCheck size={14} /> Blue Tick
              </button>
            )}
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenPhotos(g)}>
              <Upload size={14} /> Photos ({g.images?.length || 0})
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onOpenEdit(g)}>
              <Edit3 size={14} /> Edit
            </button>
            {g.approval_status !== 'approved' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onSubmitReview(g.id)}
              >
                <Send size={14} /> Submit for Review
              </button>
            )}
          </div>
        </div>

        {g.approval_status !== 'approved' && (
          <div style={{ padding: '0.55rem 0.85rem', borderRadius: '8px', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', color: 'var(--warning-text)', fontSize: '0.82rem' }}>
            This ground is <strong>{g.approval_status.replace('_', ' ')}</strong> and is not publicly bookable until approved by an ArenaSlot Admin.
            {g.rejection_reason ? ` Reason: ${g.rejection_reason}` : ''}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
          {(g.ground_sports || []).map((gs) => (
            <span key={gs.id} style={{ fontSize: '0.8rem', padding: '0.28rem 0.65rem', borderRadius: '6px', background: 'var(--bg-secondary)', border: '1px solid var(--border-neutral)' }}>
              <strong>{gs.sport_name}</strong>: Base {formatPKR(gs.base_price)} · Live {formatPKR(gs.effective_price)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
