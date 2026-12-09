import Modal from '../../components/ui/Modal';

export default function AdminSupportReplyModal({
  activeTicket,
  statusVal,
  onStatusChange,
  reply,
  onReplyChange,
  onClose,
  onSubmit,
  pending,
}) {
  return (
    <Modal isOpen={Boolean(activeTicket)} onClose={onClose} title={`Resolve Query: ${activeTicket?.subject || ''}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'grid', gap: '0.9rem' }}
      >
        <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '0.75rem', borderRadius: '8px' }}>
          {activeTicket?.description}
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select className="form-control" value={statusVal} onChange={(e) => onStatusChange(e.target.value)}>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Admin Response</label>
          <textarea
            required
            rows={3}
            className="form-control"
            placeholder="Write your solution or reply..."
            value={reply}
            onChange={(e) => onReplyChange(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Saving...' : 'Save & Notify User'}
        </button>
      </form>
    </Modal>
  );
}
