import { useQuery } from '@tanstack/react-query';
import { analyticsApi, forecastingApi, groundsApi } from '../../services/arenaApi';
import PortalSlotManager from '../../components/portal/PortalSlotManager';
import PortalBookingManager from '../../components/portal/PortalBookingManager';
import PortalDealsManager from '../../components/portal/PortalDealsManager';
import PortalRevenueView from '../../components/portal/PortalRevenueView';
import PortalSubscriptionsView from '../../components/portal/PortalSubscriptionsView';
import { BookingTrendChart, DemandForecastChart } from '../../components/portal/PortalAnalyticsSection';
import DataTable from '../../components/ui/DataTable';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { formatPKR } from '../../utils/format';

function useOwnerGrounds() {
  return useQuery({ queryKey: ['owner-grounds'], queryFn: groundsApi.listMyGrounds });
}

export function OwnerSlotsPage() {
  const { data: grounds = [], isLoading } = useOwnerGrounds();
  if (isLoading) return <LoadingSkeleton height={240} />;
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Slot &amp; Availability Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Create, open, block, or bulk-generate time slots across your grounds.
        </p>
      </div>
      <PortalSlotManager grounds={grounds} />
    </div>
  );
}

export function OwnerBookingsPage() {
  const { data: grounds = [] } = useOwnerGrounds();
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Booking Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Inspect upcoming and past bookings, customer contact details, and payment verification statuses.
        </p>
      </div>
      <PortalBookingManager grounds={grounds} />
    </div>
  );
}

export function OwnerDealsPage() {
  const { data: grounds = [] } = useOwnerGrounds();
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Deals &amp; Ground Updates</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Publish updates and deals to your ground profiles and followers.
        </p>
      </div>
      <PortalDealsManager grounds={grounds} />
    </div>
  );
}

export function OwnerEarningsPage() {
  const { data: grounds = [] } = useOwnerGrounds();
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Earnings &amp; Revenue Management</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Track verified booking revenue, platform commission shares, and owner payout records.
        </p>
      </div>
      <PortalRevenueView grounds={grounds} />
    </div>
  );
}

export function OwnerSubscriptionsPage() {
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

export function OwnerAnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['dashboard-analytics', 'all'],
    queryFn: () => analyticsApi.getDashboard(),
  });
  const { data: forecast } = useQuery({
    queryKey: ['demand-forecast', 'all'],
    queryFn: () => forecastingApi.getForecast({ days: 7 }),
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Analytics &amp; Demand Forecasting</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Historical booking observations, sport performance, and statistical demand predictions.
        </p>
      </div>

      <BookingTrendChart data={analytics?.booking_trends || []} />
      <DemandForecastChart forecastData={forecast} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.65rem' }}>Ground Performance</h3>
          <DataTable
            keyField="ground_id"
            columns={[
              { key: 'ground__name', header: 'Ground' },
              { key: 'bookings', header: 'Bookings' },
              { key: 'revenue', header: 'Gross Revenue', render: (r) => formatPKR(r.revenue) },
            ]}
            rows={analytics?.ground_performance || []}
          />
        </div>
        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.65rem' }}>Sport Performance</h3>
          <DataTable
            keyField="sport__name"
            columns={[
              { key: 'sport__name', header: 'Sport' },
              { key: 'bookings', header: 'Bookings' },
              { key: 'revenue', header: 'Gross Revenue', render: (r) => formatPKR(r.revenue) },
            ]}
            rows={analytics?.sport_performance || []}
          />
        </div>
      </div>
    </div>
  );
}
