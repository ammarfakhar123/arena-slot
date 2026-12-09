import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { bookingsApi, reviewsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ConfirmationDialog from '../../components/ui/ConfirmationDialog';

import BookingsHeaderTabs from './BookingsHeaderTabs';
import BookingCardItem from './BookingCardItem';
import ReviewBookingModal from './ReviewBookingModal';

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
      <BookingsHeaderTabs activeTab={activeTab} onTabChange={setActiveTab} />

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
            <BookingCardItem
              key={b.id}
              booking={b}
              onCancel={setCancelTarget}
              onReview={setReviewTarget}
            />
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

      <ReviewBookingModal
        reviewTarget={reviewTarget}
        rating={rating}
        onRatingChange={setRating}
        comment={comment}
        onCommentChange={setComment}
        onClose={() => setReviewTarget(null)}
        onSubmit={() => reviewMutation.mutate()}
        pending={reviewMutation.isPending}
      />
    </div>
  );
}
