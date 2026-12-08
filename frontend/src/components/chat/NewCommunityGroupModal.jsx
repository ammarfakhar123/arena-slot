import Modal from '../ui/Modal';

export default function NewCommunityGroupModal({
  isOpen,
  onClose,
  groupForm,
  onChangeForm,
  onSubmit,
  pending,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Community Group">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        style={{ display: 'grid', gap: '0.85rem' }}
      >
        <div className="form-group">
          <label className="form-label">Group Name</label>
          <input
            type="text"
            required
            className="form-control"
            placeholder="e.g. Lahore Night Futsal Squad"
            value={groupForm.name}
            onChange={(e) => onChangeForm({ ...groupForm, name: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Sport</label>
          <input
            type="text"
            className="form-control"
            placeholder="Futsal / Cricket / Padel"
            value={groupForm.sport}
            onChange={(e) => onChangeForm({ ...groupForm, sport: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <input
            type="text"
            className="form-control"
            placeholder="Weekly matches & team invites"
            value={groupForm.description}
            onChange={(e) => onChangeForm({ ...groupForm, description: e.target.value })}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Creating...' : 'Create Group'}
        </button>
      </form>
    </Modal>
  );
}
