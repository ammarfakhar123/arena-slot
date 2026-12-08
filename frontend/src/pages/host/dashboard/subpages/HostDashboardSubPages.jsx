import { BookingTrendChart } from '../../../../components/portal/PortalAnalyticsSection';
import HostKpiSection from '../../../../components/host/dashboard/HostKpiSection';
import HostQuickLinksBar from '../../../../components/host/dashboard/HostQuickLinksBar';
import HostRecentBookingsSection from '../../../../components/host/dashboard/HostRecentBookingsSection';

export function HostKpiSubPage({ assignedCount, overview }) {
  return <HostKpiSection assignedCount={assignedCount} overview={overview} />;
}

export function HostQuickLinksSubPage() {
  return <HostQuickLinksBar />;
}

export function HostTrendsSubPage({ trends }) {
  return <BookingTrendChart data={trends} />;
}

export function HostRecentBookingsSubPage({ recentBookings }) {
  return <HostRecentBookingsSection recentBookings={recentBookings} />;
}
