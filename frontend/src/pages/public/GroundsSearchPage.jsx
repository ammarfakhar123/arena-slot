import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SlidersHorizontal, X } from 'lucide-react';
import { followsApi, groundsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FilterBar from '../../components/home/FilterBar';
import GroundCard from '../../components/marketplace/GroundCard';
import { GroundGridSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Pagination from '../../components/ui/Pagination';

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

  const clearFilters = () => {
    setSearchParams({});
  };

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

  const cities = locations?.cities || [];
  const grounds = data?.results || [];
  const totalCount = data?.count || 0;

  return (
    <div className="container" style={{ paddingBlock: '2rem 4rem' }}>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Approved Venues Directory</span>
          <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', margin: 0 }}>
            Explore Sports Grounds &amp; Courts
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn-sm ${advancedOpen ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setAdvancedOpen((v) => !v)}
          >
            <SlidersHorizontal size={15} />
            More Filters {activeFilterEntries.length > 0 ? `(${activeFilterEntries.length})` : ''}
          </button>

          <label htmlFor="sort-select" className="sr-only">Sort grounds</label>
          <select
            id="sort-select"
            className="form-control"
            style={{ width: 'auto', minWidth: 185 }}
            value={filters.ordering}
            onChange={(e) => updateFilter('ordering', e.target.value)}
          >
            <option value="rating_desc">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest Listed</option>
          </select>
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <FilterBar
          sports={sports}
          cities={cities}
          initialValues={{
            sport: filters.sport,
            city: filters.city,
            date: searchParams.get('date') || '',
            facility: filters.search,
          }}
          onFilterSubmit={handleTopFilterSubmit}
        />
      </div>

        {advancedOpen && (
          <div
            className="surface-card"
            style={{
              padding: '1.25rem',
              marginBottom: '1.25rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '0.85rem',
              alignItems: 'end',
            }}
          >
            <div className="form-group">
              <label htmlFor="f-search" className="form-label">Search Name or Area</label>
              <input
                id="f-search"
                type="text"
                className="form-control"
                placeholder="e.g. DHA, Padel"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="f-area" className="form-label">Area / Sector</label>
              <input
                id="f-area"
                type="text"
                className="form-control"
                placeholder="e.g. F-6, Gulberg"
                value={filters.area}
                onChange={(e) => updateFilter('area', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="f-venue" className="form-label">Venue Type</label>
              <select
                id="f-venue"
                className="form-control"
                value={filters.venue_type}
                onChange={(e) => updateFilter('venue_type', e.target.value)}
              >
                <option value="">Any Environment</option>
                <option value="outdoor">Outdoor</option>
                <option value="indoor">Indoor</option>
                <option value="hybrid">Indoor &amp; Outdoor</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="f-minp" className="form-label">Min PKR / hr</label>
              <input
                id="f-minp"
                type="number"
                min="0"
                className="form-control"
                placeholder="1000"
                value={filters.min_price}
                onChange={(e) => updateFilter('min_price', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="f-maxp" className="form-label">Max PKR / hr</label>
              <input
                id="f-maxp"
                type="number"
                min="0"
                className="form-control"
                placeholder="8000"
                value={filters.max_price}
                onChange={(e) => updateFilter('max_price', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="f-rating" className="form-label">Min Rating</label>
              <select
                id="f-rating"
                className="form-control"
                value={filters.min_rating}
                onChange={(e) => updateFilter('min_rating', e.target.value)}
              >
                <option value="">Any Rating</option>
                <option value="4">4.0+ Stars</option>
                <option value="3">3.0+ Stars</option>
              </select>
            </div>

            {activeFilterEntries.length > 0 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                Clear All
              </button>
            )}
          </div>
        )}

        {activeFilterEntries.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.25rem', alignItems: 'center' }}>
            {activeFilterEntries.map(([k, v]) => (
              <button
                key={k}
                type="button"
                onClick={() => updateFilter(k, '')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.3rem 0.65rem',
                  borderRadius: '6px',
                  border: '1px solid var(--brand-lime-border)',
                  background: 'var(--brand-lime-soft)',
                  color: 'var(--brand-navy)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span>{k.replace('_', ' ')}: {v}</span>
                <X size={13} />
              </button>
            ))}
          </div>
        )}

        <div style={{ marginBottom: '1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Showing <strong>{grounds.length}</strong> of <strong>{totalCount}</strong> approved venues
        </div>

        {isLoading ? (
          <GroundGridSkeleton count={8} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : grounds.length === 0 ? (
          <EmptyState
            title="No matching grounds found"
            description="Try widening your city, sport, or PKR budget filters to see available venues."
            action={
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                Reset Search Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grounds-grid-4">
              {grounds.map((ground) => (
                <GroundCard
                  key={ground.id}
                  ground={ground}
                  onToggleFollow={
                    isAuthenticated && user?.role === 'player'
                      ? (id) => followMutation.mutate(id)
                      : null
                  }
                  followPending={followMutation.isPending}
                />
              ))}
            </div>
            <Pagination
              page={filters.page}
              totalCount={totalCount}
              onPageChange={(p) => updateFilter('page', String(p))}
            />
          </>
        )}
      </div>
  );
}
