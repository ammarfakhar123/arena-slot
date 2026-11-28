import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There is nothing to display right now.',
  action = null,
}) {
  return (
    <div
      className="surface-card"
      style={{
        padding: '3rem 1.5rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.75rem',
        background: 'var(--bg-secondary)',
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: '12px',
          background: '#ffffff',
          border: '1px solid var(--border-neutral)',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--brand-navy)',
        }}
      >
        <Icon size={22} />
      </div>
      <h3 style={{ margin: 0, fontSize: '1.08rem' }}>{title}</h3>
      <p style={{ margin: 0, maxWidth: '460px', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
        {description}
      </p>
      {action ? <div style={{ marginTop: '0.5rem' }}>{action}</div> : null}
    </div>
  );
}
