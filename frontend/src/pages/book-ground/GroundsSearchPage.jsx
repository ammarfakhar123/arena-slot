import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { followsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

import SearchHeaderSection from './SearchHeaderSection';
import SearchFiltersSection from './SearchFiltersSection';
import SearchResultsSection from './SearchResultsSection';

export default function GroundsSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const filters = {
    search: searchParams.get('search') || '',
    city: searchParams.get('city') || '',
    area: searchParams.get('area') || '',
    sport: searchParams.get('sport') || '',
    venue_type: searchParams.get('venue_type') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    min_rating: searchParams.get('min_rating') || '',
    ordering: searchParams.get('ordering') || 'rating_desc',
    page: Number(searchParams.get('page') || 1),
  };

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleTopFilterSubmit = ({ sport, city, date, facility }) => {
    const next = new URLSearchParams(searchParams);
    if (sport) next.set('sport', sport);
    else next.delete('sport');
    if (city) next.set('city', city);
    else next.delete('city');
    if (date) next.set('date', date);
    else next.delete('date');
    if (facility) next.set('search', facility);
    else if (!filters.search) next.delete('search');
    next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({});

  const { data: sports = [] } = useQuery({ queryKey: ['sports'], queryFn: groundsApi.listSports });
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: groundsApi.listLocations });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['grounds-search', filters],
    queryFn: () => {
      const params = { page_size: 12 };
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== null) params[k] = v;
      });
      return groundsApi.searchGrounds(params);
    },
  });

  const followMutation = useMutation({
    mutationFn: (groundId) => followsApi.toggleFollow(groundId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['grounds-search'] });
      pushToast(res.followed ? 'Added to followed grounds.' : 'Unfollowed ground.', 'success');
    },
    onError: () => pushToast('Sign in as a Player to follow grounds.', 'error'),
  });

  const activeFilterEntries = Object.entries(filters).filter(
    ([k, v]) => v && !['ordering', 'page'].includes(k)
  );

  return (
    <div className="container" style={{ paddingBlock: '2rem 4rem' }}>
      <SearchHeaderSection
        advancedOpen={advancedOpen}
        onToggleAdvanced={() => setAdvancedOpen((v) => !v)}
        activeFiltersCount={activeFilterEntries.length}
        ordering={filters.ordering}
        onOrderingChange={(val) => updateFilter('ordering', val)}
      />

      <SearchFiltersSection
        sports={sports}
        cities={locations?.cities || []}
        filters={filters}
        dateParam={searchParams.get('date') || ''}
        advancedOpen={advancedOpen}
        activeFilterEntries={activeFilterEntries}
        onTopFilterSubmit={handleTopFilterSubmit}
        onUpdateFilter={updateFilter}
        onClearFilters={clearFilters}
      />

      <SearchResultsSection
        grounds={data?.results || []}
        totalCount={data?.count || 0}
        page={filters.page}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        onClearFilters={clearFilters}
        onToggleFollow={
          isAuthenticated && user?.role === 'player'
            ? (id) => followMutation.mutate(id)
            : null
        }
        followPending={followMutation.isPending}
        onPageChange={(p) => updateFilter('page', String(p))}
      />
    </div>
  );
}
