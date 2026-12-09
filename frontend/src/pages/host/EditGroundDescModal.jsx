import Modal from '../../components/ui/Modal';

export default function EditGroundDescModal({ editing, desc, onDescChange, onClose, onSubmit, pending }) {
  return (
    <Modal isOpen={Boolean(editing)} onClose={onClose} title={`Edit Description — ${editing?.name || ''}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'grid', gap: '1rem' }}
      >
        <div className="form-group">
          <label className="form-label">Ground Operational Description</label>
          <textarea rows={4} required className="form-control" value={desc} onChange={(e) => onDescChange(e.target.value)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={pending}>Save Description</button>
        </div>
      </form>
    </Modal>
  );
}
