import { Edit3 } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';

export default function AssignedGroundCard({ ground: g, onEdit }) {
  return (
    <div className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{g.name}</h2>
            <StatusBadge status={g.approval_status} />
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            {g.address} ({g.area}, {g.city}) · Owner: {g.owner_name}
          </div>
        </div>

        <button type="button" className="btn btn-outline btn-sm" onClick={() => onEdit(g)}>
          <Edit3 size={14} /> Update Info
        </button>
      </div>
      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{g.description}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
        {(g.ground_sports || []).map((gs) => (
          <span key={gs.id} style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', borderRadius: '6px', background: 'var(--brand-lime-soft)', color: 'var(--brand-navy)', fontWeight: 600 }}>
            {gs.sport_name}: {formatPKR(gs.effective_price)}/hr
          </span>
        ))}
      </div>
    </div>
  );
}
