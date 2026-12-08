import HostSlotsSubPage from './subpages/HostSlotsSubPage';

export default function HostSlotsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Slot Schedule</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Open, block, or add slots for your assigned grounds. Changes reflect immediately on the player marketplace.
        </p>
      </div>
      <HostSlotsSubPage />
    </div>
  );
}
