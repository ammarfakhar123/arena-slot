import LoyaltyBannerSubPage from './subpages/LoyaltyBannerSubPage';
import FollowedGroundsGridSubPage from './subpages/FollowedGroundsGridSubPage';
import FollowedDealsFeedSubPage from './subpages/FollowedDealsFeedSubPage';

export default function FollowedGroundsPage() {
  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem', display: 'grid', gap: '2.5rem' }}>
      <LoyaltyBannerSubPage />
      <FollowedGroundsGridSubPage />
      <FollowedDealsFeedSubPage />
    </div>
  );
}
