import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import SearchFiltersSection from '../../../../components/grounds-search/SearchFiltersSection';

export default function SearchFiltersSubPage({
  filters,
  dateParam,
  advancedOpen,
  activeFilterEntries,
  onTopFilterSubmit,
  onUpdateFilter,
  onClearFilters,
}) {
  const { data: sports = [] } = useQuery({ queryKey: ['sports'], queryFn: groundsApi.listSports });
  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: groundsApi.listLocations });

  return (
    <SearchFiltersSection
      sports={sports}
      cities={locations?.cities || []}
      filters={filters}
      dateParam={dateParam}
      advancedOpen={advancedOpen}
      activeFilterEntries={activeFilterEntries}
      onTopFilterSubmit={onTopFilterSubmit}
      onUpdateFilter={onUpdateFilter}
      onClearFilters={onClearFilters}
    />
  );
}
