import { CheckCircle2 } from 'lucide-react';

export default function GroundAmenitiesSection({ facilities }) {
  if (!facilities?.length) return null;

  return (
    <section id="amenities" className="surface-card" style={{ padding: '1.35rem' }}>
      <h2 style={{ fontSize: '1.12rem', marginBottom: '0.85rem' }}>Amenities</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
        {facilities.map((fac) => (
          <span
            key={fac}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0.8rem',
              borderRadius: '8px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-neutral)',
              fontSize: '0.86rem',
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={15} color="#16a34a" />
            {fac}
          </span>
        ))}
      </div>
    </section>
  );
}
