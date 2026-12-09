import { RatingDisplay, ReviewCard } from '../../components/marketplace/RatingDisplay';

export default function GroundReviewsSection({ ground, reviews }) {
  return (
    <section id="reviews" className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.85rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: '1.12rem', margin: 0 }}>Player Ratings &amp; Reviews</h2>
        <RatingDisplay rating={ground.average_rating} count={ground.review_count} />
      </div>
      {reviews.length === 0 ? (
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          No verified player reviews yet. Players can submit reviews after completing a booking.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          {reviews.map((rev) => (
            <ReviewCard key={rev.id} review={rev} />
          ))}
        </div>
      )}
    </section>
  );
}
