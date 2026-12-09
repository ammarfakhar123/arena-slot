import Modal from '../../components/ui/Modal';

export default function ReviewBookingModal({
  reviewTarget,
  rating,
  onRatingChange,
  comment,
  onCommentChange,
  onClose,
  onSubmit,
  pending,
}) {
  return (
    <Modal
      isOpen={Boolean(reviewTarget)}
      onClose={onClose}
      title={`Review ${reviewTarget?.ground_name || ''}`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'grid', gap: '1rem' }}
      >
        <div className="form-group">
          <label htmlFor="rev-rating" className="form-label">Rating (1 to 5 Stars)</label>
          <select
            id="rev-rating"
            className="form-control"
            value={rating}
            onChange={(e) => onRatingChange(e.target.value)}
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
            onChange={(e) => onCommentChange(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? 'Submitting...' : 'Publish Review'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
