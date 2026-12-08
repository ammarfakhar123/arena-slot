import { UserPlus } from 'lucide-react';

export default function AssignHostFormSection({
  hostId,
  onHostChange,
  groundId,
  onGroundChange,
  eligibleHosts,
  grounds,
  onSubmit,
  pending,
}) {
  return (
    <form
      className="surface-card"
      style={{ padding: '1.15rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem', alignItems: 'end' }}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <div className="form-group">
        <label htmlFor="ah-host" className="form-label">Select Eligible Host</label>
        <select id="ah-host" required className="form-control" value={hostId} onChange={(e) => onHostChange(e.target.value)}>
          <option value="">Choose a registered Host...</option>
          {eligibleHosts.map((h) => (
            <option key={h.id} value={h.id}>{h.name} ({h.email})</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="ah-ground" className="form-label">Select Your Ground</label>
        <select id="ah-ground" required className="form-control" value={groundId} onChange={(e) => onGroundChange(e.target.value)}>
          <option value="">Choose a Ground...</option>
          {grounds.map((g) => (
            <option key={g.id} value={g.id}>{g.name} ({g.city})</option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        <UserPlus size={16} /> Assign Host
      </button>
    </form>
  );
}
