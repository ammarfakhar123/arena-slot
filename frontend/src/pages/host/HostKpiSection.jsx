import { Ban, Building2, CalendarCheck, CalendarClock, CheckCircle2, Lock } from 'lucide-react';
import StatCard from '../../components/ui/StatCard';

export default function HostKpiSection({ assignedCount, overview: ov }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
      <StatCard label="Assigned Grounds" value={assignedCount} icon={Building2} />
      <StatCard label="Today's Bookings" value={ov.today_bookings} hint={`${ov.upcoming_bookings} upcoming`} icon={CalendarClock} accent />
      <StatCard label="Available Upcoming Slots" value={ov.available_slots} icon={CheckCircle2} />
      <StatCard label="Booked Upcoming Slots" value={ov.booked_slots} icon={Lock} />
      <StatCard label="Blocked Slots" value={ov.blocked_slots} icon={Ban} />
      <StatCard label="Total Verified Bookings" value={ov.total_bookings} icon={CalendarCheck} />
    </div>
  );
}
