import { Star } from 'lucide-react';

export function RatingDisplay({ rating, count }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, fontSize: '0.9rem' }}>
      <Star size={16} fill="#f59e0b" color="#f59e0b" />
      <span>{Number(rating || 0).toFixed(1)}</span>
      {typeof count === 'number' && (
        <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </span>
  );
}

export function ReviewCard({ review }) {
  return (
    <div className="surface-card" style={{ padding: '1rem 1.1rem', display: 'grid', gap: '0.45rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
        <strong style={{ color: 'var(--brand-navy)', fontSize: '0.94rem' }}>{review.player_name}</strong>
        <RatingDisplay rating={review.rating} />
      </div>
      <p style={{ margin: 0, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{review.comment}</p>
      <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
        Verified Booking #{review.booking_reference}
      </span>
    </div>
  );
}
