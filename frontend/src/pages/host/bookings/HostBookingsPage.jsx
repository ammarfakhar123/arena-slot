import HostBookingsSubPage from './subpages/HostBookingsSubPage';

export default function HostBookingsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Assigned Ground Bookings</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          View and manage upcoming and past bookings strictly for your assigned grounds.
        </p>
      </div>
      <HostBookingsSubPage />
    </div>
  );
}
