import { LifeBuoy } from 'lucide-react';
import { formatDateShort } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function SupportRequestList({ requests, isLoading, isError, onRetry }) {
  return (
    <div>
      <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Submitted Requests</h2>
      {isLoading ? (
        <LoadingSkeleton height={180} />
      ) : isError ? (
        <ErrorState onRetry={onRetry} />
      ) : requests.length === 0 ? (
        <EmptyState icon={LifeBuoy} title="No support requests" description="Requests you submit will appear here along with status updates and Admin replies." />
      ) : (
        <div style={{ display: 'grid', gap: '0.85rem' }}>
          {requests.map((r) => (
            <div key={r.id} className="surface-card" style={{ padding: '1.1rem', display: 'grid', gap: '0.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>{r.subject}</strong>
                <StatusBadge status={r.status} />
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {r.category} {r.ground_name ? `· ${r.ground_name}` : ''} · {formatDateShort(r.created_at)}
              </div>
              <p style={{ margin: 0, fontSize: '0.89rem', color: 'var(--text-primary)' }}>{r.description}</p>
              {r.admin_reply && (
                <div style={{ marginTop: '0.35rem', padding: '0.75rem', borderRadius: '8px', background: 'var(--success-bg)', border: '1px solid var(--success-border)', fontSize: '0.86rem' }}>
                  <strong>Admin Reply:</strong> {r.admin_reply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
