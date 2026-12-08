import OwnerMessagesSubPage from './subpages/OwnerMessagesSubPage';

export default function OwnerMessagesPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Player Negotiations &amp; Coupons</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Respond to player inquiries, agree on custom adjustments, and issue discount coupon codes directly in chat.
        </p>
      </div>

      <OwnerMessagesSubPage />
    </div>
  );
}
