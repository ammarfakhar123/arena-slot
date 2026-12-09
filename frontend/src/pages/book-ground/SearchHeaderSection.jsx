import { SlidersHorizontal } from 'lucide-react';

export default function SearchHeaderSection({
  advancedOpen,
  onToggleAdvanced,
  activeFiltersCount,
  ordering,
  onOrderingChange,
}) {
  return (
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
          onClick={onToggleAdvanced}
        >
          <SlidersHorizontal size={15} />
          More Filters {activeFiltersCount > 0 ? `(${activeFiltersCount})` : ''}
        </button>

        <label htmlFor="sort-select" className="sr-only">Sort grounds</label>
        <select
          id="sort-select"
          className="form-control"
          style={{ width: 'auto', minWidth: 185 }}
          value={ordering}
          onChange={(e) => onOrderingChange(e.target.value)}
        >
          <option value="rating_desc">Highest Rated</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="newest">Newest Listed</option>
        </select>
      </div>
    </div>
  );
}
