import HostReportsSubPage from './subpages/HostReportsSubPage';

export default function HostReportsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Reports &amp; Earnings</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Booking totals and payout visibility scoped exclusively to your assigned grounds.
        </p>
      </div>
      <HostReportsSubPage />
    </div>
  );
}
