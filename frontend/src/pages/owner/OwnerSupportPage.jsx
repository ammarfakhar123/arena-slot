import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LifeBuoy, Send } from 'lucide-react';
import { groundsApi, supportApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDateShort } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function OwnerSupportPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ ground: '', subject: '', category: 'Ground Approval', description: '' });

  const { data: grounds = [] } = useQuery({ queryKey: ['owner-grounds'], queryFn: groundsApi.listMyGrounds });
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['owner-support'],
    queryFn: supportApi.listMyRequests,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      supportApi.createRequest({
        ...form,
        ground: form.ground ? Number(form.ground) : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-support'] });
      pushToast('Support request submitted.', 'success');
      setForm({ ground: '', subject: '', category: 'General', description: '' });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not submit request.'), 'error'),
  });

  const requests = data?.results || [];

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Support Desk</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Submit support requests regarding ground verification, payouts, or scheduling and track Admin responses.
        </p>
      </div>

      <form
        className="surface-card"
        style={{ padding: '1.25rem', display: 'grid', gap: '0.9rem' }}
        onSubmit={(e) => {
          e.preventDefault();
          createMutation.mutate();
        }}
      >
        <h2 style={{ fontSize: '1.05rem', margin: 0 }}>New Support Request</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
          <div className="form-group">
            <label className="form-label">Related Ground (Optional)</label>
            <select className="form-control" value={form.ground} onChange={(e) => setForm({ ...form, ground: e.target.value })}>
              <option value="">General Account Issue</option>
              {grounds.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="Ground Approval">Ground Approval</option>
              <option value="Pricing & Payouts">Pricing &amp; Payouts</option>
              <option value="Subscriptions">Subscriptions</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="General">General</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Subject</label>
          <input type="text" required className="form-control" placeholder="Brief summary of your request" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea rows={3} required className="form-control" placeholder="Provide full details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={createMutation.isPending}>
            <Send size={15} /> {createMutation.isPending ? 'Submitting...' : 'Submit Support Request'}
          </button>
        </div>
      </form>

      <div>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Submitted Requests</h2>
        {isLoading ? (
          <LoadingSkeleton height={180} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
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
    </div>
  );
}
