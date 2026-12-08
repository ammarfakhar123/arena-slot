const ROLE_OPTIONS = [
  { value: 'player', label: 'Player', desc: 'Search grounds, book slots & review venues' },
  { value: 'ground_owner', label: 'Ground Owner', desc: 'List facilities, manage slots, hosts & earnings' },
];

export default function RegisterRoleSelector({ selectedRole, onSelectRole }) {
  return (
    <div className="form-group">
      <span className="form-label">Account Role</span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.55rem' }}>
        {ROLE_OPTIONS.map((opt) => {
          const active = selectedRole === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelectRole(opt.value)}
              style={{
                padding: '0.7rem',
                borderRadius: '8px',
                border: active ? '2px solid var(--brand-navy)' : '1px solid var(--border-strong)',
                background: active ? 'var(--brand-lime-soft)' : '#ffffff',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <strong style={{ display: 'block', fontSize: '0.88rem', color: 'var(--brand-navy)' }}>
                {opt.label}
              </strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35, display: 'block', marginTop: '0.2rem' }}>
                {opt.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
