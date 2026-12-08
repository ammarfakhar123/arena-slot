import { BookingTrendChart } from '../../../../components/portal/PortalAnalyticsSection';
import OwnerKpiSection from '../../../../components/owner/dashboard/OwnerKpiSection';
import OwnerSlotActivitySection from '../../../../components/owner/dashboard/OwnerSlotActivitySection';
import OwnerRecentBookingsSection from '../../../../components/owner/dashboard/OwnerRecentBookingsSection';

export function OwnerKpiSubPage({ overview }) {
  return <OwnerKpiSection overview={overview} />;
}

export function OwnerTrendsSubPage({ trends }) {
  return <BookingTrendChart data={trends} />;
}

export function OwnerActivitySubPage({ busySlots, lessBusySlots }) {
  return <OwnerSlotActivitySection busySlots={busySlots} lessBusySlots={lessBusySlots} />;
}

export function OwnerRecentBookingsSubPage({ recentBookings }) {
  return <OwnerRecentBookingsSection recentBookings={recentBookings} />;
}
