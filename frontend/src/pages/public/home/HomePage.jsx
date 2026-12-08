import { useAuth } from '../../../context/AuthContext';
import PlayerFeedHomePage from '../../player/feed/PlayerFeedHomePage';

import HeroSubPage from './subpages/HeroSubPage';
import FeaturedGroundsSubPage from './subpages/FeaturedGroundsSubPage';
import WhatWeOfferSubPage from './subpages/WhatWeOfferSubPage';
import SportsCategorySubPage from './subpages/SportsCategorySubPage';
import CompleteSolutionSubPage from './subpages/CompleteSolutionSubPage';
import AboutStatementSubPage from './subpages/AboutStatementSubPage';
import LocationsSubPage from './subpages/LocationsSubPage';
import TestimonialsSubPage from './subpages/TestimonialsSubPage';
import ReadyToPlaySubPage from './subpages/ReadyToPlaySubPage';
import DealsSubPage from './subpages/DealsSubPage';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <PlayerFeedHomePage />;
  }

  return (
    <div>
      <HeroSubPage />
      <FeaturedGroundsSubPage />
      <WhatWeOfferSubPage />
      <SportsCategorySubPage />
      <CompleteSolutionSubPage />
      <AboutStatementSubPage />
      <LocationsSubPage />
      <TestimonialsSubPage />
      <ReadyToPlaySubPage />
      <DealsSubPage />
    </div>
  );
}
