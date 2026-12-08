import { Check, Gift, ShieldCheck } from 'lucide-react';
import { formatPKR } from '../../../utils/format';

export default function OnboardingPlanCard({ plan, isPopular, onSelect, pending }) {
  return (
    <div
      className="surface-card"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        border: isPopular ? '2px solid var(--brand-lime)' : undefined,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        <span className="section-eyebrow" style={{ margin: 0 }}>{plan.plan_name}</span>
        <span
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '0.2rem 0.55rem',
            borderRadius: '999px',
            background: 'var(--brand-lime-soft)',
            color: 'var(--brand-navy)',
          }}
        >
          <Gift size={11} style={{ marginRight: 3, verticalAlign: '-1px' }} />
          1-Month Free Trial
        </span>
      </div>

      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand-navy)' }}>
        {formatPKR(plan.amount)}
        <span style={{ fontSize: '0.84rem', fontWeight: 500, color: 'var(--text-secondary)' }}> / month after trial</span>
      </div>

      <div
        style={{
          background: 'var(--bg-secondary)',
          padding: '0.65rem 0.8rem',
          borderRadius: '8px',
          fontSize: '0.82rem',
          fontWeight: 700,
          color: 'var(--brand-navy)',
        }}
      >
        <div>{plan.max_grounds}</div>
        <div style={{ fontWeight: 500, color: 'var(--text-secondary)', marginTop: 2 }}>{plan.revenue_limit}</div>
      </div>

      <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'grid', gap: '0.45rem', fontSize: '0.85rem', color: 'var(--text-secondary)', flex: 1 }}>
        {(plan.features || []).map((f) => (
          <li key={f} style={{ listStyle: 'none', display: 'flex', alignItems: 'flex-start', gap: '0.4rem', marginLeft: '-1.1rem' }}>
            <Check size={15} color="var(--brand-lime)" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={`btn ${isPopular ? 'btn-primary' : 'btn-navy'}`}
        disabled={pending}
        onClick={() => onSelect(plan.code)}
      >
        <ShieldCheck size={16} />
        {pending ? 'Activating Trial...' : 'Start 1-Month Free Trial'}
      </button>
    </div>
  );
}
