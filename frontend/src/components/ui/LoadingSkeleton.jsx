export function LoadingSkeleton({ height = 24, width = '100%', style = {} }) {
  return (
    <div
      className="skeleton"
      aria-hidden="true"
      style={{ height, width, ...style }}
    />
  );
}

export function GroundGridSkeleton({ count = 6 }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
        gap: '1.25rem',
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="surface-card" style={{ overflow: 'hidden' }}>
          <LoadingSkeleton height={190} style={{ borderRadius: 0 }} />
          <div style={{ padding: '1rem', display: 'grid', gap: '0.6rem' }}>
            <LoadingSkeleton height={20} width="72%" />
            <LoadingSkeleton height={14} width="50%" />
            <LoadingSkeleton height={34} width="100%" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default LoadingSkeleton;
