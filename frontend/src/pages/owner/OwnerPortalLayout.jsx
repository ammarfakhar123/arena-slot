import {
  Building2,
  CalendarCheck,
  CalendarClock,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  Tag,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';

const OWNER_NAV = [
  { to: '/owner/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/owner/grounds', label: 'My Grounds', icon: Building2 },
  { to: '/owner/slots', label: 'Slots & Calendar', icon: CalendarClock },
  { to: '/owner/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/owner/messages', label: 'Messages & Coupons', icon: MessageSquare },
  { to: '/owner/pricing', label: 'Pricing', icon: Tag },
  { to: '/owner/hosts', label: 'Hosts', icon: Users },
  { to: '/owner/deals', label: 'Deals & Updates', icon: Tag },
  { to: '/owner/earnings', label: 'Earnings', icon: Wallet },
  { to: '/owner/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/owner/analytics', label: 'Analytics & Forecast', icon: TrendingUp },
  { to: '/owner/support', label: 'Support', icon: LifeBuoy },
];

export default function OwnerPortalLayout() {
  return <DashboardLayout portalTitle="Ground Owner Portal" navItems={OWNER_NAV} />;
}
