import OwnerSlotsSubPage from './subpages/OwnerSlotsSubPage';

export default function OwnerSlotsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Slot &amp; Availability Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Create, open, block, or bulk-generate time slots across your grounds.
        </p>
      </div>
      <OwnerSlotsSubPage />
    </div>
  );
}
