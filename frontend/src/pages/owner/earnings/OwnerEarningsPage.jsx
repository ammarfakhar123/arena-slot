import OwnerEarningsSubPage from './subpages/OwnerEarningsSubPage';

export default function OwnerEarningsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Earnings &amp; Revenue Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Track verified booking revenue, platform commission shares, and owner payout records.
        </p>
      </div>
      <OwnerEarningsSubPage />
    </div>
  );
}
