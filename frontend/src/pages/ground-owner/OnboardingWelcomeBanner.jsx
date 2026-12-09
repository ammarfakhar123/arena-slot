import { ShieldCheck } from 'lucide-react';

export default function OnboardingWelcomeBanner() {
  return (
    <div
      className="surface-card"
      style={{
        padding: '1.75rem 2rem',
        background: 'linear-gradient(135deg, #010120 0%, #0d1642 100%)',
        color: '#ffffff',
        display: 'grid',
        gap: '0.65rem',
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          background: 'rgba(137, 198, 1, 0.2)',
          color: 'var(--brand-lime)',
          padding: '0.28rem 0.7rem',
          borderRadius: '999px',
          fontSize: '0.78rem',
          fontWeight: 700,
          width: 'fit-content',
        }}
      >
        <ShieldCheck size={14} /> WELCOME TO ARENASLOT SAAS
      </span>
      <h1 style={{ margin: 0, fontSize: '1.75rem', color: '#ffffff' }}>
        Choose Your Ground Owner SaaS Plan — Start With a 1-Month Free Trial
      </h1>
      <p style={{ margin: 0, fontSize: '0.94rem', color: '#cbd5e1', lineHeight: 1.55 }}>
        Every new Ground Owner gets a <strong>full 30-day Free Trial</strong> on any tier. After your 1-month trial,
        billing applies based on your arenas count and monthly revenue tier.
      </p>
    </div>
  );
}
