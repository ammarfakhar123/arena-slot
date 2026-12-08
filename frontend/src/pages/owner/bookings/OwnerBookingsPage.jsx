import OwnerBookingsSubPage from './subpages/OwnerBookingsSubPage';

export default function OwnerBookingsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Booking Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Inspect upcoming and past bookings, customer contact details, and payment verification statuses.
        </p>
      </div>
      <OwnerBookingsSubPage />
    </div>
  );
}
