import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { followsApi, groundsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import FeaturedGroundsSection from '../../../../components/home/FeaturedGroundsSection';

export default function FeaturedGroundsSubPage() {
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
  );
}
