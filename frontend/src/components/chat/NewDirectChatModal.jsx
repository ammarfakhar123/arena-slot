import { Search } from 'lucide-react';
import Modal from '../ui/Modal';

export default function NewDirectChatModal({
  isOpen,
  onClose,
  searchPeople,
  onSearchChange,
  people,
  onStartDirect,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Message — Search People">
      <div style={{ display: 'grid', gap: '0.85rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.2rem' }}
            placeholder="Search players, ground owners, or hosts..."
            value={searchPeople}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div style={{ maxHeight: 280, overflowY: 'auto', display: 'grid', gap: '0.45rem' }}>
          {people.map((p) => (
            <button
              key={p.id}
              type="button"
              className="surface-card"
              style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', textAlign: 'left' }}
              onClick={() => onStartDirect(p.id)}
            >
              <div>
                <strong style={{ color: 'var(--brand-navy)', fontSize: '0.9rem' }}>{p.name}</strong>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {p.role?.replace('_', ' ')} {p.city ? `· ${p.city}` : ''}
                </div>
              </div>
              <span className="btn btn-primary btn-sm">Message</span>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
