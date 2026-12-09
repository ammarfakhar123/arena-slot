import PortalSubscriptionsView from '../../components/portal/PortalSubscriptionsView';

export default function OwnerSubscriptionsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Subscriptions</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Select and manage your monthly ArenaSlot plan (PKR 800, 1,200, or 1,500).
        </p>
      </div>
      <PortalSubscriptionsView />
    </div>
  );
}
