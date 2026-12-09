import { Building2, CalendarCheck, CalendarClock, ShieldCheck, Wallet } from 'lucide-react';
import { formatPKR } from '../../utils/format';
import StatCard from '../../components/ui/StatCard';

export default function OwnerKpiSection({ overview: ov }) {
  return (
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
  );
}
