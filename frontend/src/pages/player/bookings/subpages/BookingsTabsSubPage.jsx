import BookingsHeaderTabs from '../../../../components/bookings/BookingsHeaderTabs';

export default function BookingsTabsSubPage({ activeTab, onTabChange }) {
  return <BookingsHeaderTabs activeTab={activeTab} onTabChange={onTabChange} />;
}
