import Modal from '../../components/ui/Modal';

export default function AdminRejectGroundModal({ rejectTarget, rejectReason, onReasonChange, onClose, onSubmit, pending }) {
  return (
    <Modal isOpen={Boolean(rejectTarget)} onClose={onClose} title={`Reject ${rejectTarget?.name || ''}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'grid', gap: '0.9rem' }}
      >
        <div className="form-group">
          <label className="form-label">Rejection Reason (Sent to Owner)</label>
          <textarea
            required
            rows={3}
            className="form-control"
            placeholder="e.g. Please upload clear turf photos and verify address."
            value={rejectReason}
            onChange={(e) => onReasonChange(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-danger" disabled={pending}>
            Confirm Reject
          </button>
        </div>
      </form>
    </Modal>
  );
}
