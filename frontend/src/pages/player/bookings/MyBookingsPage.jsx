import { useState } from 'react';
import BookingsTabsSubPage from './subpages/BookingsTabsSubPage';
import BookingsListSubPage from './subpages/BookingsListSubPage';

export default function MyBookingsPage() {
  const [activeTab, setActiveTab] = useState('all');

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <BookingsTabsSubPage activeTab={activeTab} onTabChange={setActiveTab} />
      <BookingsListSubPage activeTab={activeTab} />
    </div>
  );
}
