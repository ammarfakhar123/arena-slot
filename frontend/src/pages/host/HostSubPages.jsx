import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Edit3 } from 'lucide-react';
import { forecastingApi, groundsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR } from '../../utils/format';
import PortalSlotManager from '../../components/portal/PortalSlotManager';
import PortalBookingManager from '../../components/portal/PortalBookingManager';
import PortalDealsManager from '../../components/portal/PortalDealsManager';
import PortalRevenueView from '../../components/portal/PortalRevenueView';
import PortalSubscriptionsView from '../../components/portal/PortalSubscriptionsView';
import { DemandForecastChart } from '../../components/portal/PortalAnalyticsSection';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';

function useAssignedGrounds() {
  return useQuery({ queryKey: ['host-assigned-grounds'], queryFn: groundsApi.listAssignedGrounds });
}

export function HostAssignedGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const { data: grounds = [], isLoading } = useAssignedGrounds();
  const [editing, setEditing] = useState(null);
  const [desc, setDesc] = useState('');

  const updateMutation = useMutation({
    mutationFn: () => groundsApi.updateAssignedGround(editing.id, { description: desc }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['host-assigned-grounds'] });
      pushToast('Ground details updated.', 'success');
      setEditing(null);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to update ground.'), 'error'),
  });

  if (isLoading) return <LoadingSkeleton height={240} />;

  if (!grounds.length) {
    return (
      <EmptyState
        icon={Building2}
        title="No Assigned Grounds"
        description="Ask your Ground Owner to assign a ground to your Host account."
      />
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Assigned Grounds</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Grounds delegated to your Host account. Ownership, pricing, and deletion remain restricted to the Ground Owner and Admin.
        </p>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {grounds.map((g) => (
          <div key={g.id} className="surface-card" style={{ padding: '1.25rem', display: 'grid', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{g.name}</h2>
                  <StatusBadge status={g.approval_status} />
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  {g.address} ({g.area}, {g.city}) · Owner: {g.owner_name}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setEditing(g);
                  setDesc(g.description);
                }}
              >
                <Edit3 size={14} /> Update Info
              </button>
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{g.description}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {(g.ground_sports || []).map((gs) => (
                <span key={gs.id} style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', borderRadius: '6px', background: 'var(--brand-lime-soft)', color: 'var(--brand-navy)', fontWeight: 600 }}>
                  {gs.sport_name}: {formatPKR(gs.effective_price)}/hr
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit Description — ${editing?.name || ''}`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMutation.mutate();
          }}
          style={{ display: 'grid', gap: '1rem' }}
        >
          <div className="form-group">
            <label className="form-label">Ground Operational Description</label>
            <textarea rows={4} required className="form-control" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={updateMutation.isPending}>Save Description</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function HostSlotsPage() {
  const { data: grounds = [], isLoading } = useAssignedGrounds();
  if (isLoading) return <LoadingSkeleton height={240} />;
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Slot Schedule</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Open, block, or add slots for your assigned grounds. Changes reflect immediately on the player marketplace.
        </p>
      </div>
      <PortalSlotManager grounds={grounds} isHost />
    </div>
  );
}

export function HostBookingsPage() {
  const { data: grounds = [], isLoading } = useAssignedGrounds();
  if (isLoading) return <LoadingSkeleton height={240} />;
  if (!grounds.length) {
    return <EmptyState title="No Assigned Grounds" description="Assigned ground bookings will appear once a Ground Owner assigns you." />;
  }
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Assigned Ground Bookings</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          View and manage upcoming and past bookings strictly for your assigned grounds.
        </p>
      </div>
      <PortalBookingManager grounds={grounds} />
    </div>
  );
}

export function HostDealsPage() {
  const { data: grounds = [] } = useAssignedGrounds();
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Deals &amp; Ground Updates</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Post operational updates and announcements for your assigned grounds.
        </p>
      </div>
      <PortalDealsManager grounds={grounds} />
    </div>
  );
}

export function HostReportsPage() {
  const { data: grounds = [], isLoading } = useAssignedGrounds();
  const { data: forecast } = useQuery({
    queryKey: ['host-forecast', 'all'],
    queryFn: () => forecastingApi.getForecast({ days: 7 }),
    enabled: grounds.length > 0,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  if (!grounds.length) {
    return <EmptyState title="No Assigned Grounds" description="Reports are scoped to grounds assigned to your Host account." />;
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Host Reports, Earnings &amp; Demand Forecast</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Booking totals, demand trends, and payout visibility scoped exclusively to your assigned grounds.
        </p>
      </div>
      <DemandForecastChart forecastData={forecast} />
      <PortalRevenueView grounds={grounds} isHost />
    </div>
  );
}

export function HostSubscriptionsPage() {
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
