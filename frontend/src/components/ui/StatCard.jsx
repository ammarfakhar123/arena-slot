export default function StatCard({ label, value, hint, icon: Icon, accent = false }) {
  return (
    <div
      className="surface-card"
      style={{
        padding: '1.2rem 1.3rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        borderLeft: accent ? '4px solid var(--brand-lime)' : '1px solid var(--border-neutral)',
      }}
    >
      {Icon ? (
        <span
          style={{
            width: 48,
            height: 48,
            borderRadius: '12px',
            background: accent ? 'var(--brand-lime)' : 'var(--brand-lime-soft)',
            display: 'grid',
            placeItems: 'center',
            color: accent ? '#ffffff' : 'var(--brand-navy)',
            flexShrink: 0,
          }}
        >
          <Icon size={22} />
        </span>
      ) : null}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', minWidth: 0 }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {label}
        </span>
        <div
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '1.45rem',
            fontWeight: 800,
            color: 'var(--brand-navy)',
            lineHeight: 1.15,
          }}
        >
          {value}
        </div>
        {hint ? (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{hint}</span>
        ) : null}
      </div>
    </div>
  );
}
