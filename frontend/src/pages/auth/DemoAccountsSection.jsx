import { ShieldCheck } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { label: 'Player', email: 'player1@arenaslot.pk' },
  { label: 'Ground Owner', email: 'owner1@arenaslot.pk' },
  { label: 'Host', email: 'host1@arenaslot.pk' },
  { label: 'Admin', email: 'admin@arenaslot.pk' },
];

export default function DemoAccountsSection({ onSelectDemo }) {
  return (
    <div
      style={{
        marginTop: '1.5rem',
        padding: '0.9rem',
        borderRadius: '8px',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-neutral)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          fontSize: '0.78rem',
          fontWeight: 700,
          color: 'var(--brand-navy)',
          marginBottom: '0.5rem',
        }}
      >
        <ShieldCheck size={15} color="var(--brand-lime-active)" />
        Development Test Accounts (Seed Data)
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {DEMO_ACCOUNTS.map((acc) => (
          <button
            key={acc.email}
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onSelectDemo(acc.email)}
          >
            {acc.label}
          </button>
        ))}
      </div>
    </div>
  );
}
