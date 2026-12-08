import SearchHeaderSection from '../../../../components/grounds-search/SearchHeaderSection';

export default function SearchHeaderSubPage({
  advancedOpen,
  onToggleAdvanced,
  activeFiltersCount,
  ordering,
  onOrderingChange,
}) {
  return (
    <SearchHeaderSection
      advancedOpen={advancedOpen}
      onToggleAdvanced={onToggleAdvanced}
      activeFiltersCount={activeFiltersCount}
      ordering={ordering}
      onOrderingChange={onOrderingChange}
    />
  );
}
