import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchHeaderSubPage from './subpages/SearchHeaderSubPage';
import SearchFiltersSubPage from './subpages/SearchFiltersSubPage';
import SearchResultsSubPage from './subpages/SearchResultsSubPage';

export default function GroundsSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [advancedOpen, setAdvancedOpen] = useState(false);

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
  const activeFilterEntries = Object.entries(filters).filter(
    ([k, v]) => v && !['ordering', 'page'].includes(k)
  );

  return (
    <div className="container" style={{ paddingBlock: '2rem 4rem' }}>
      <SearchHeaderSubPage
        advancedOpen={advancedOpen}
        onToggleAdvanced={() => setAdvancedOpen((v) => !v)}
        activeFiltersCount={activeFilterEntries.length}
        ordering={filters.ordering}
        onOrderingChange={(val) => updateFilter('ordering', val)}
      />

      <SearchFiltersSubPage
        filters={filters}
        dateParam={searchParams.get('date') || ''}
        advancedOpen={advancedOpen}
        activeFilterEntries={activeFilterEntries}
        onTopFilterSubmit={handleTopFilterSubmit}
        onUpdateFilter={updateFilter}
        onClearFilters={clearFilters}
      />

      <SearchResultsSubPage
        filters={filters}
        onClearFilters={clearFilters}
        onPageChange={(p) => updateFilter('page', String(p))}
      />
    </div>
  );
}
