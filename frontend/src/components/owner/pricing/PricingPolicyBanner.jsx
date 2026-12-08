import { ShieldAlert } from 'lucide-react';

export default function PricingPolicyBanner({ policyText }) {
  return (
    <div
      style={{
        padding: '0.85rem 1rem',
        borderRadius: '10px',
        background: 'var(--info-bg)',
        border: '1px solid var(--info-border)',
        color: 'var(--info-text)',
        fontSize: '0.86rem',
        display: 'flex',
        gap: '0.6rem',
        alignItems: 'center',
      }}
    >
      <ShieldAlert size={18} style={{ flexShrink: 0 }} />
      <span>{policyText}</span>
    </div>
  );
}
