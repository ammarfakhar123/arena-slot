import { Tag } from 'lucide-react';

export default function GroundDealsSection({ deals }) {
  if (!deals?.length) return null;

  return (
    <section id="deals" className="surface-card" style={{ padding: '1.35rem', display: 'grid', gap: '0.85rem' }}>
      <h2 style={{ fontSize: '1.12rem', margin: 0 }}>Venue Deals &amp; Updates</h2>
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {deals.map((d) => (
          <div
            key={d.id}
            style={{
              padding: '0.9rem 1rem',
              borderRadius: '10px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-neutral)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  padding: '0.18rem 0.5rem',
                  borderRadius: '5px',
                  background: 'var(--brand-lime-soft)',
                  color: 'var(--brand-navy)',
                }}
              >
                <Tag size={11} style={{ marginRight: 3, verticalAlign: '-1px' }} />
                {d.promo_badge || d.post_type}
              </span>
              <strong style={{ fontSize: '0.95rem', color: 'var(--brand-navy)' }}>{d.title}</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{d.content}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
