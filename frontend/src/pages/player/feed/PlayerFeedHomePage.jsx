import { FeedMobileSubPage, FeedSidebarSubPage } from './subpages/FeedSidebarSubPage';
import FeedMainSubPage from './subpages/FeedMainSubPage';
import FeedRightSubPage from './subpages/FeedRightSubPage';

export default function PlayerFeedHomePage() {
  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: 'calc(100vh - 72px)', paddingBlock: '1.25rem 3.5rem' }}>
      <div className="container as-feed-layout">
        <FeedMobileSubPage />
        <FeedSidebarSubPage />
        <FeedMainSubPage />
        <FeedRightSubPage />
      </div>
    </div>
  );
}
