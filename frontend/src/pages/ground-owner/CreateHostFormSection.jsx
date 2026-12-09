import { UserPlus } from 'lucide-react';

export default function CreateHostFormSection({ newHost, setNewHost, grounds, onSubmit, pending }) {
  return (
    <form
      className="surface-card"
      style={{ padding: '1.25rem', display: 'grid', gap: '0.9rem' }}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <strong style={{ fontSize: '0.98rem', color: 'var(--brand-navy)' }}>Create New Host Account</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
        <div className="form-group">
          <label className="form-label">Host Name</label>
          <input type="text" required className="form-control" placeholder="e.g. Tariq Mehmood" value={newHost.name} onChange={(e) => setNewHost({ ...newHost, name: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Login Email</label>
          <input type="email" required className="form-control" placeholder="host@yourground.pk" value={newHost.email} onChange={(e) => setNewHost({ ...newHost, email: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Password (min 8 chars)</label>
          <input type="password" minLength={8} required className="form-control" placeholder="••••••••" value={newHost.password} onChange={(e) => setNewHost({ ...newHost, password: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Assign to Ground</label>
          <select required className="form-control" value={newHost.ground_id} onChange={(e) => setNewHost({ ...newHost, ground_id: e.target.value })}>
            <option value="">Choose Ground...</option>
            {grounds.map((g) => (
              <option key={g.id} value={g.id}>{g.name} ({g.city})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-navy" disabled={pending}>
          <UserPlus size={16} /> {pending ? 'Creating...' : 'Create & Assign Host'}
        </button>
      </div>
    </form>
  );
}
