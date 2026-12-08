import { formatPKR } from '../../../utils/format';

export default function PricingItemCard({ item, value, onChange, onSave }) {
  return (
    <div className="surface-card" style={{ padding: '1.2rem', display: 'grid', gap: '0.85rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{item.ground_name} — {item.sport_name}</h2>
          <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            Live Marketplace Price: <strong style={{ color: 'var(--brand-navy)' }}>{formatPKR(item.live_price)}</strong>
            {' · '}
            Admin Approved Override: <strong>{item.approved_price ? formatPKR(item.approved_price) : 'Using Base Price'}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <input
            type="number"
            min="100"
            className="form-control"
            style={{ width: 130 }}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Base price for ${item.ground_name} ${item.sport_name}`}
          />
          <button type="button" className="btn btn-primary btn-sm" onClick={onSave}>
            Save Base Price
          </button>
        </div>
      </div>
    </div>
  );
}
