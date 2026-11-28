import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Star } from 'lucide-react';
import { bookingsApi, reviewsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import Modal from '../../components/ui/Modal';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';

const TABS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'confirmed', label: 'Upcoming / Confirmed' },
  { key: 'awaiting_payment', label: 'Pending Payment' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyBookingsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('all');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const { data: bookings = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['my-bookings', activeTab],
    queryFn: () =>
      bookingsApi.listMyBookings(activeTab !== 'all' ? { status: activeTab } : {}),
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId) => bookingsApi.cancelBooking(bookingId, 'Cancelled by player'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      pushToast('Booking cancelled and slot availability updated.', 'success');
      setCancelTarget(null);
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Cancellation not permitted for this booking.'), 'error');
      setCancelTarget(null);
    },
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      reviewsApi.createReview({
        booking_id: reviewTarget.id,
        rating: Number(rating),
        comment,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      pushToast('Thank you! Your verified review has been published.', 'success');
      setReviewTarget(null);
      setComment('');
      setRating(5);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to submit review.'), 'error'),
  });

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Player Account</span>
          <h1 className="section-title">My Bookings</h1>
        </div>
        <Link to="/grounds" className="btn btn-primary btn-sm">
          Book Another Ground
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`btn btn-sm ${activeTab === t.key ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSkeleton height={240} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No bookings in this view"
          description="Browse approved sports grounds to reserve your next match slot."
          action={
            <Link to="/grounds" className="btn btn-primary">
              Explore Grounds
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {bookings.map((b) => (
            <div key={b.id} className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.85rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    Ref: {b.booking_reference}
                  </span>
                  <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.12rem' }}>
                    <Link to={`/grounds/${b.ground}`}>{b.ground_name}</Link>
                  </h2>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <StatusBadge status={b.status} />
                  {b.latest_payment && (
                    <StatusBadge
                      status={b.latest_payment.status}
                      label={`Payment: ${b.latest_payment.status}`}
                    />
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', fontSize: '0.88rem' }}>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Sport &amp; Location</span>
                  <strong>{b.sport_name}</strong> · {b.ground_area}, {b.ground_city}
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Schedule</span>
                  <strong>{formatDateShort(b.slot_date)}</strong> ({formatTime12h(b.start_time)} – {formatTime12h(b.end_time)})
                </div>
                <div>
                  <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.75rem' }}>Amount</span>
                  <strong>{formatPKR(b.total_amount)}</strong>
                  {b.latest_payment?.transaction_id && (
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Tx: {b.latest_payment.transaction_id}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-neutral)' }}>
                {b.status === 'awaiting_payment' && (
                  <Link to={`/checkout/${b.id}`} className="btn btn-primary btn-sm">
                    Complete Payment
                  </Link>
                )}
                {['pending', 'awaiting_payment', 'confirmed'].includes(b.status) && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setCancelTarget(b)}
                  >
                    Cancel Booking
                  </button>
                )}
                {b.can_review && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setReviewTarget(b)}
                  >
                    <Star size={14} /> Rate &amp; Review
                  </button>
                )}
                <Link to={`/grounds/${b.ground}`} className="btn btn-ghost btn-sm">
                  View Ground
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cancelMutation.mutate(cancelTarget.id)}
        loading={cancelMutation.isPending}
        title="Cancel Booking"
        message={
          cancelTarget
            ? `Cancel booking ${cancelTarget.booking_reference} at ${cancelTarget.ground_name}? Policy requires at least ${cancelTarget.cancellation_policy_hours} hours notice for confirmed bookings.`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
      />

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Review ${reviewTarget?.ground_name || ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            reviewMutation.mutate();
          }}
          style={{ display: 'grid', gap: '1rem' }}
        >
          <div className="form-group">
            <label htmlFor="rev-rating" className="form-label">Rating (1 to 5 Stars)</label>
            <select
              id="rev-rating"
              className="form-control"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              <option value={5}>5 — Excellent</option>
              <option value={4}>4 — Very Good</option>
              <option value={3}>3 — Good</option>
              <option value={2}>2 — Fair</option>
              <option value={1}>1 — Poor</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="rev-comment" className="form-label">Your Experience</label>
            <textarea
              id="rev-comment"
              rows={4}
              required
              minLength={5}
              className="form-control"
              placeholder="Share details on turf quality, lighting, facilities, and punctuality..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setReviewTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={reviewMutation.isPending}>
              {reviewMutation.isPending ? 'Submitting...' : 'Publish Review'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
