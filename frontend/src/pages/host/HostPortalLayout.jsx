import {
  Building2,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  Tag,
  TrendingUp,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';

const HOST_NAV = [
  { to: '/host/dashboard', label: 'Operations Home', icon: LayoutDashboard },
  { to: '/host/grounds', label: 'Assigned Grounds', icon: Building2 },
  { to: '/host/slots', label: 'Slot Schedule', icon: CalendarClock },
  { to: '/host/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/host/deals', label: 'Deals & Updates', icon: Tag },
  { to: '/host/reports', label: 'Reports & Earnings', icon: TrendingUp },
  { to: '/host/subscriptions', label: 'Subscriptions', icon: CreditCard },
];

export default function HostPortalLayout() {
  return <DashboardLayout portalTitle="Host Operations Portal" navItems={HOST_NAV} />;
}
