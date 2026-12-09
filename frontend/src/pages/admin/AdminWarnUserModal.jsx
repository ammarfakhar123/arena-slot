import Modal from '../../components/ui/Modal';

export default function AdminWarnUserModal({ warnTarget, warnMessage, onMessageChange, onClose, onSubmit, pending }) {
  return (
    <Modal isOpen={Boolean(warnTarget)} onClose={onClose} title={`Send Warning to ${warnTarget?.name || ''}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!warnMessage.trim()) return;
          onSubmit();
        }}
        style={{ display: 'grid', gap: '0.9rem' }}
      >
        <div className="form-group">
          <label className="form-label">Official Policy Warning Message</label>
          <textarea
            required
            rows={3}
            className="form-control"
            placeholder="e.g. Please follow ArenaSlot community guidelines when posting on the feed."
            value={warnMessage}
            onChange={(e) => onMessageChange(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? 'Sending...' : 'Send Warning'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
