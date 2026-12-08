import MessagesInboxSubPage from './subpages/MessagesInboxSubPage';

export default function PlayerMessagesPage() {
  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Negotiations &amp; Coupons</span>
          <h1 className="section-title">Messages with Ground Owners</h1>
          <p className="section-subtitle">
            Discuss group adjustments, timing requests, and receive discount coupon codes for checkout.
          </p>
        </div>
      </div>

      <MessagesInboxSubPage />
    </div>
  );
}
