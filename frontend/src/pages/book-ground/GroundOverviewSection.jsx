export default function GroundOverviewSection({ description }) {
  return (
    <section id="overview" className="surface-card" style={{ padding: '1.35rem' }}>
      <h2 style={{ fontSize: '1.12rem', marginBottom: '0.65rem' }}>Overview</h2>
      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.65 }}>
        {description}
      </p>
    </section>
  );
}
