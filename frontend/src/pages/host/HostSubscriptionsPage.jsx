import PortalSubscriptionsView from '../../components/portal/PortalSubscriptionsView';

export default function HostSubscriptionsPage() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Subscription Plans</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Manage your monthly PKR 800, 1,200, or 1,500 Host subscription.
        </p>
      </div>
      <PortalSubscriptionsView />
    </div>
  );
}
