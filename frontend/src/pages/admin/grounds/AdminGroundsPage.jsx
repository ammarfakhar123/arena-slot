import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import { AdminGroundsTableSubPage, AdminRejectGroundSubPage } from './subpages/AdminGroundsSubPages';

export default function AdminGroundsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['admin-grounds', statusFilter],
    queryFn: () => adminApi.listGrounds(statusFilter ? { approval_status: statusFilter } : {}),
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Ground Approvals</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Approve pending sports arenas to make them live on the marketplace or reject with feedback.
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <AdminGroundsTableSubPage
        grounds={grounds}
        onReject={(r) => {
          setRejectTarget(r);
          setRejectReason('');
        }}
      />

      <AdminRejectGroundSubPage
        rejectTarget={rejectTarget}
        rejectReason={rejectReason}
        onReasonChange={setRejectReason}
        onClose={() => {
          setRejectTarget(null);
          setRejectReason('');
        }}
      />
    </div>
  );
}
