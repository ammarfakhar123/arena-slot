import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Ban, Building2, CalendarCheck, CalendarClock, CheckCircle2, Lock } from 'lucide-react';
import { analyticsApi, forecastingApi, groundsApi } from '../../services/arenaApi';
import { formatDateShort, formatPKR, formatTime12h } from '../../utils/format';
import StatCard from '../../components/ui/StatCard';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import { BookingTrendChart, DemandForecastChart } from '../../components/portal/PortalAnalyticsSection';

export default function HostDashboardPage() {
  const [groundFilter, setGroundFilter] = useState('');

  const { data: assignedGrounds = [], isLoading: loadingGrounds } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  const { data: analytics, isLoading: loadingAnalytics, isError, refetch } = useQuery({
    queryKey: ['host-analytics', groundFilter],
    queryFn: () => analyticsApi.getDashboard(groundFilter ? { ground: groundFilter } : {}),
    enabled: assignedGrounds.length > 0,
  });

  const { data: forecast } = useQuery({
    queryKey: ['host-forecast', groundFilter],
    queryFn: () => forecastingApi.getForecast(groundFilter ? { ground: groundFilter, days: 7 } : { days: 7 }),
    enabled: assignedGrounds.length > 0,
  });

  if (loadingGrounds) return <LoadingSkeleton height={300} />;

  if (!assignedGrounds.length) {
    return (
      <EmptyState
        icon={Building2}
        title="No Assigned Grounds Yet"
        description="Your Host account is active, but a Ground Owner must assign at least one ground to your account before scheduling, bookings, and operational reports become available."
      />
    );
  }

  if (loadingAnalytics) return <LoadingSkeleton height={300} />;
  if (isError || !analytics) return <ErrorState onRetry={refetch} />;

  const ov = analytics.overview;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Daily Operations Dashboard</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Manage today&apos;s bookings and slot availability for your assigned grounds.
          </p>
        </div>

        <select
          className="form-control"
          style={{ width: 'auto', minWidth: 230 }}
          value={groundFilter}
          onChange={(e) => setGroundFilter(e.target.value)}
        >
          <option value="">All Assigned Grounds ({assignedGrounds.length})</option>
          {assignedGrounds.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
        <StatCard label="Assigned Grounds" value={assignedGrounds.length} icon={Building2} />
        <StatCard label="Today's Bookings" value={ov.today_bookings} hint={`${ov.upcoming_bookings} upcoming`} icon={CalendarClock} accent />
        <StatCard label="Available Upcoming Slots" value={ov.available_slots} icon={CheckCircle2} />
        <StatCard label="Booked Upcoming Slots" value={ov.booked_slots} icon={Lock} />
        <StatCard label="Blocked Slots" value={ov.blocked_slots} icon={Ban} />
        <StatCard label="Total Verified Bookings" value={ov.total_bookings} icon={CalendarCheck} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
        <Link to="/host/slots" className="btn btn-primary btn-sm">Open Slot Calendar</Link>
        <Link to="/host/bookings" className="btn btn-outline btn-sm">Inspect All Bookings</Link>
        <Link to="/host/deals" className="btn btn-outline btn-sm">Post Ground Update</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        <BookingTrendChart data={analytics.booking_trends} />
        <DemandForecastChart forecastData={forecast} />
      </div>

      <div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Recent Activity (Assigned Grounds)</h3>
        <DataTable
          columns={[
            { key: 'booking_reference', header: 'Reference', render: (r) => <strong>{r.booking_reference}</strong> },
            { key: 'ground_name', header: 'Ground' },
            { key: 'player_name', header: 'Player' },
            { key: 'slot_date', header: 'Schedule', render: (r) => `${formatDateShort(r.slot_date)} (${formatTime12h(r.start_time)})` },
            { key: 'total_amount', header: 'Amount', render: (r) => formatPKR(r.total_amount) },
            { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={analytics.recent_bookings}
        />
      </div>
    </div>
  );
}
