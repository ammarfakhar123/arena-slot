import { Send } from 'lucide-react';

export default function SupportRequestForm({ form, setForm, grounds, onSubmit, pending }) {
  return (
    <form
      className="surface-card"
      style={{ padding: '1.25rem', display: 'grid', gap: '0.9rem' }}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h2 style={{ fontSize: '1.05rem', margin: 0 }}>New Support Request</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
        <div className="form-group">
          <label className="form-label">Related Ground (Optional)</label>
          <select className="form-control" value={form.ground} onChange={(e) => setForm({ ...form, ground: e.target.value })}>
            <option value="">General Account Issue</option>
            {grounds.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="Ground Approval">Ground Approval</option>
            <option value="Pricing & Payouts">Pricing &amp; Payouts</option>
            <option value="Subscriptions">Subscriptions</option>
            <option value="Technical Issue">Technical Issue</option>
            <option value="General">General</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Subject</label>
        <input type="text" required className="form-control" placeholder="Brief summary of your request" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea rows={3} required className="form-control" placeholder="Provide full details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          <Send size={15} /> {pending ? 'Submitting...' : 'Submit Support Request'}
        </button>
      </div>
    </form>
  );
}
