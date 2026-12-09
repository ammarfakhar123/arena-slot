import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dealsApi, followsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

import HeroSection from './HeroSection';
import FeaturedGroundsSection from './FeaturedGroundsSection';
import WhatWeOfferSection from './WhatWeOfferSection';
import SportsCategorySection from './SportsCategorySection';
import CompleteSolutionSection from './CompleteSolutionSection';
import AboutStatementSection from './AboutStatementSection';
import LocationsSection from './LocationsSection';
import TestimonialsSection from './TestimonialsSection';
import ReadyToPlaySection from './ReadyToPlaySection';
import DealsSection from './DealsSection';
import AppDownloadSection from './AppDownloadSection';
import AppDownloadPopup from './AppDownloadPopup';
import PlayerFeedHomePage from '../player/PlayerFeedHomePage';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <PlayerFeedHomePage />;
  }
  return <PublicHomeContent />;
}

function PublicHomeContent() {
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [homeSport, setHomeSport] = useState('');
  const [homeCity, setHomeCity] = useState('');

  const { data: sports = [] } = useQuery({
    queryKey: ['sports'],
    queryFn: groundsApi.listSports,
  });

  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: groundsApi.listLocations,
  });

  const {
    data: groundsRes,
    isLoading: loadingGrounds,
    isError: groundsError,
    refetch: refetchGrounds,
  } = useQuery({
    queryKey: ['home-grounds', homeSport, homeCity],
    queryFn: () =>
      groundsApi.searchGrounds({
        page_size: 8,
        ordering: 'rating_desc',
        ...(homeSport ? { sport: homeSport } : {}),
        ...(homeCity ? { city: homeCity } : {}),
      }),
  });

  const { data: dealsRes } = useQuery({
    queryKey: ['public-deals'],
    queryFn: () => dealsApi.listPublicDeals({ page_size: 4 }),
  });

  const followMutation = useMutation({
    mutationFn: (groundId) => followsApi.toggleFollow(groundId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['home-grounds'] });
      pushToast(
        res.followed ? 'Added to your followed grounds.' : 'Removed from followed grounds.',
        'success'
      );
    },
    onError: () => pushToast('Please sign in with a Player account to follow grounds.', 'error'),
  });

  const handleToggleFollow =
    isAuthenticated && user?.role === 'player'
      ? (id) => followMutation.mutate(id)
      : null;

  return (
    <div>
      <HeroSection />
      <FeaturedGroundsSection
        grounds={groundsRes?.results || []}
        sports={sports}
        cities={locations?.cities || []}
        selectedSport={homeSport}
        selectedCity={homeCity}
        onSportChange={setHomeSport}
        onCityChange={setHomeCity}
        isLoading={loadingGrounds}
        isError={groundsError}
        onRetry={refetchGrounds}
        onToggleFollow={handleToggleFollow}
        followPending={followMutation.isPending}
      />
      <WhatWeOfferSection />
      <SportsCategorySection sports={sports} />
      <CompleteSolutionSection />
      <AboutStatementSection />
      <LocationsSection />
      <TestimonialsSection />
      <ReadyToPlaySection />
      <DealsSection deals={dealsRes?.results || []} />
      <AppDownloadSection />
      <AppDownloadPopup />
    </div>
  );
}
