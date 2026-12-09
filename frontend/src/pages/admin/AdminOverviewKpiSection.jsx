import { Building2, CalendarCheck, Film, LifeBuoy, ShieldAlert, Users, Wallet } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import StatCard from '../../components/ui/StatCard';

export default function AdminOverviewKpiSection({ overview: ov }) {
  return (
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
  );
}
