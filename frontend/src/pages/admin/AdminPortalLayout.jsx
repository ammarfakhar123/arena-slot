import {
  Building2,
  CalendarCheck,
  LayoutDashboard,
  LifeBuoy,
  MessageSquareText,
  ShieldAlert,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/feed', label: 'Feed & Reels Review', icon: MessageSquareText },
  { to: '/admin/users', label: 'Users & Suspensions', icon: Users },
  { to: '/admin/grounds', label: 'Ground Approvals', icon: Building2 },
  { to: '/admin/bookings', label: 'All Bookings', icon: CalendarCheck },
  { to: '/admin/support', label: 'Support Queries', icon: LifeBuoy },
];

export default function AdminPortalLayout() {
  return <DashboardLayout portalTitle="Admin Control Center" navItems={ADMIN_NAV} />;
}
