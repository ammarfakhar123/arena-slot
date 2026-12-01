import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, Film, LifeBuoy, ShieldAlert, Users, Wallet } from 'lucide-react';
import { adminApi } from '../../services/arenaApi';
import { formatPKR } from '../../utils/format';
import StatCard from '../../components/ui/StatCard';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';

export default function AdminDashboardPage() {
  const { data: ov, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: adminApi.getOverview,
  });

  if (isLoading) return <LoadingSkeleton height={300} />;
  if (isError || !ov) return <ErrorState onRetry={refetch} />;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Admin Control Overview</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Monitor platform users, ground approvals, bookings, community feed posts, and support queries.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <StatCard
          label="Total Users"
          value={ov.total_users}
          hint={`${ov.total_players} players · ${ov.total_owners} owners · ${ov.total_hosts} hosts`}
          icon={Users}
        />
        <StatCard
          label="Suspended Accounts"
          value={ov.suspended_users}
          hint="Inactive / suspended"
          icon={ShieldAlert}
        />
        <StatCard
          label="Grounds"
          value={ov.total_grounds}
          hint={`${ov.approved_grounds} approved · ${ov.pending_grounds} pending`}
          icon={Building2}
        />
        <StatCard
          label="Total Bookings"
          value={ov.total_bookings}
          hint={`${ov.confirmed_bookings} confirmed / completed`}
          icon={CalendarCheck}
        />
        <StatCard
          label="Booking Volume"
          value={formatPKR(ov.total_booking_volume)}
          hint="Verified platform volume"
          icon={Wallet}
          accent
        />
        <StatCard
          label="Open Support Queries"
          value={ov.open_support_queries}
          hint="Needs admin response"
          icon={LifeBuoy}
        />
        <StatCard
          label="Feed Posts & Stories"
          value={ov.total_feed_posts}
          hint={`${ov.active_stories} active 24h stories`}
          icon={Film}
        />
      </div>

      <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
        <Link to="/admin/grounds" className="btn btn-primary btn-sm">Review Pending Grounds ({ov.pending_grounds})</Link>
        <Link to="/admin/feed" className="btn btn-navy btn-sm">Moderate Feed &amp; Reels</Link>
        <Link to="/admin/users" className="btn btn-outline btn-sm">Manage Users &amp; Warnings</Link>
        <Link to="/admin/bookings" className="btn btn-outline btn-sm">Inspect All Bookings</Link>
        <Link to="/admin/support" className="btn btn-outline btn-sm">Solve Support Queries ({ov.open_support_queries})</Link>
      </div>
    </div>
  );
}
