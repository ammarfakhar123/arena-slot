import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dealsApi, followsApi, groundsApi, recommendationsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

import HeroSection from '../../components/home/HeroSection';
import FeaturedGroundsSection from '../../components/home/FeaturedGroundsSection';
import WhatWeOfferSection from '../../components/home/WhatWeOfferSection';
import SportsCategorySection from '../../components/home/SportsCategorySection';
import CompleteSolutionSection from '../../components/home/CompleteSolutionSection';
import AboutStatementSection from '../../components/home/AboutStatementSection';
import RecommendedSection from '../../components/home/RecommendedSection';
import LocationsSection from '../../components/home/LocationsSection';
import TestimonialsSection from '../../components/home/TestimonialsSection';
import ReadyToPlaySection from '../../components/home/ReadyToPlaySection';
import DealsSection from '../../components/home/DealsSection';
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

  const { data: recRes } = useQuery({
    queryKey: ['recommendations', user?.id],
    queryFn: () => recommendationsApi.listRecommendations(4),
    enabled: isAuthenticated,
  });

  const { data: dealsRes } = useQuery({
    queryKey: ['public-deals'],
    queryFn: () => dealsApi.listPublicDeals({ page_size: 4 }),
  });

  const followMutation = useMutation({
    mutationFn: (groundId) => followsApi.toggleFollow(groundId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['home-grounds'] });
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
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

  const cities = locations?.cities || [];

  return (
    <div>
      {/* 1. DreamSports Hero + Ticker (No filter inside or below hero on Home) */}
      <HeroSection />

      {/* 2. Reserve Your Pitch — 4-column Ground Cards with Sport & City quick filter */}
      <FeaturedGroundsSection
        grounds={groundsRes?.results || []}
        sports={sports}
        cities={cities}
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

      {/* 3. Built For The Beautiful Game — What We Offer */}
      <WhatWeOfferSection />

      {/* 4. Explore by Sport — Continuous Auto-Loop + Manual Carousel */}
      <SportsCategorySection sports={sports} />

      {/* 5. Complete Solution With ArenaSlot */}
      <CompleteSolutionSection />

      {/* 6. About Statement Section */}
      <AboutStatementSection />

      {/* 7. Personalized Recommendations (logged-in players) */}
      <RecommendedSection
        recRes={recRes}
        onToggleFollow={handleToggleFollow}
        followPending={followMutation.isPending}
      />

      {/* 8. Explore by City — 1 Row of 4 (Rawalpindi, Islamabad, Lahore, Peshawar) */}
      <LocationsSection />

      {/* 9. Dark Testimonials — Players Who Trust Us */}
      <TestimonialsSection />

      {/* 10. Ready To Play Lime Banner */}
      <ReadyToPlaySection />

      {/* 11. Attractive Deals (Book 2 Get 1 Free + 15+1 Loyalty + Owner Deals) */}
      <DealsSection deals={dealsRes?.results || []} />
    </div>
  );
}
