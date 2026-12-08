import { BookingTrendChart } from '../../../../components/portal/PortalAnalyticsSection';
import AnalyticsTablesSection from '../../../../components/portal/analytics/AnalyticsTablesSection';

export function AnalyticsTrendsSubPage({ trends }) {
  return <BookingTrendChart data={trends} />;
}

export function AnalyticsTablesSubPage({ groundPerformance, sportPerformance }) {
  return (
    <AnalyticsTablesSection
      groundPerformance={groundPerformance}
      sportPerformance={sportPerformance}
    />
  );
}
