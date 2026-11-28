import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, CalendarCheck, CalendarClock, Clock, ShieldCheck, Wallet } from 'lucide-react';
import { analyticsApi, forecastingApi, groundsApi } from '../../services/arenaApi';
import { formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import DataTable from '../../components/ui/DataTable';
import { BookingTrendChart, DemandForecastChart } from '../../components/portal/PortalAnalyticsSection';

export default function OwnerDashboardPage() {
  const [groundFilter, setGroundFilter] = useState('');

  const { data: myGrounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  const { data: analytics, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard-analytics', groundFilter],
    queryFn: () => analyticsApi.getDashboard(groundFilter ? { ground: groundFilter } : {}),
  });

  const { data: forecast } = useQuery({
    queryKey: ['demand-forecast', groundFilter],
    queryFn: () => forecastingApi.getForecast(groundFilter ? { ground: groundFilter, days: 7 } : { days: 7 }),
  });

  if (isLoading) return <LoadingSkeleton height={340} />;
  if (isError || !analytics) return <ErrorState onRetry={refetch} />;

  const ov = analytics.overview;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Overview</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Live metrics across your registered grounds, bookings, and demand forecasts.
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 230 }}
          value={groundFilter}
          onChange={(e) => setGroundFilter(e.target.value)}
          aria-label="Filter dashboard by ground"
        >
          <option value="">All Owned Grounds ({myGrounds.length})</option>
          {myGrounds.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <StatCard
          label="Owned Grounds"
          value={ov.total_grounds}
          hint={`${ov.approved_grounds} approved · ${ov.pending_grounds} pending`}
          icon={Building2}
        />
        <StatCard
          label="Today's Bookings"
          value={ov.today_bookings}
          hint={`${ov.upcoming_bookings} upcoming`}
          icon={CalendarClock}
        />
        <StatCard
          label="Total Verified Bookings"
          value={ov.total_bookings}
          hint="Confirmed + completed"
          icon={CalendarCheck}
        />
        <StatCard
          label="Monthly Net Earnings"
          value={formatPKR(ov.monthly_net_earnings)}
          hint={`Gross: ${formatPKR(ov.monthly_gross_revenue)}`}
          icon={Wallet}
          accent
        />
        <StatCard
          label="Subscription"
          value={ov.subscription_plan || 'None'}
          hint={`Status: ${ov.subscription_status}`}
          icon={ShieldCheck}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        <BookingTrendChart data={analytics.booking_trends} />
        <DemandForecastChart forecastData={forecast} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
        <div className="surface-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Clock size={16} color="var(--brand-lime-active)" /> Busy Time Slots
          </h3>
          {analytics.busy_slots?.length ? (
            <div style={{ display: 'grid', gap: '0.45rem' }}>
              {analytics.busy_slots.map((s) => (
                <div key={s.time} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', paddingBlock: '0.3rem', borderBottom: '1px solid var(--border-neutral)' }}>
                  <strong>{formatTime12h(s.time)}</strong>
                  <span>{s.bookings} bookings</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>No booking data yet.</p>
          )}
        </div>

        <div className="surface-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Clock size={16} color="var(--text-secondary)" /> Less Busy Time Slots
          </h3>
          {analytics.less_busy_slots?.length ? (
            <div style={{ display: 'grid', gap: '0.45rem' }}>
              {analytics.less_busy_slots.map((s) => (
                <div key={s.time} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', paddingBlock: '0.3rem', borderBottom: '1px solid var(--border-neutral)' }}>
                  <strong>{formatTime12h(s.time)}</strong>
                  <span>{s.bookings} bookings</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', margin: 0 }}>No booking data yet.</p>
          )}
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Recent Booking Activity</h3>
        <DataTable
          columns={[
            { key: 'booking_reference', header: 'Reference', render: (r) => <strong>{r.booking_reference}</strong> },
            { key: 'ground_name', header: 'Ground' },
            { key: 'player_name', header: 'Player' },
            { key: 'slot_date', header: 'Date & Time', render: (r) => `${formatDateShort(r.slot_date)} (${formatTime12h(r.start_time)})` },
            { key: 'total_amount', header: 'Amount', render: (r) => formatPKR(r.total_amount) },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={analytics.recent_bookings}
          emptyTitle="No recent bookings"
          emptyDescription="Bookings for your grounds will show here in real time."
        />
      </div>
    </div>
  );
}
