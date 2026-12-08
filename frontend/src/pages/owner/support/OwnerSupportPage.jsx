import { SupportFormSubPage, SupportHistorySubPage } from './subpages/OwnerSupportSubPages';

export default function OwnerSupportPage() {
  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Support Desk</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Submit support requests regarding ground verification, payouts, or scheduling and track Admin responses.
        </p>
      </div>

      <SupportFormSubPage />
      <SupportHistorySubPage />
    </div>
  );
}
