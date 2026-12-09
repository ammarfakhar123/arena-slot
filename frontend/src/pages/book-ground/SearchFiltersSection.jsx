import { X } from 'lucide-react';
import FilterBar from '../../components/marketplace/FilterBar.jsx';

export default function SearchFiltersSection({
  sports,
  cities,
  filters,
  dateParam,
  advancedOpen,
  activeFilterEntries,
  onTopFilterSubmit,
  onUpdateFilter,
  onClearFilters,
}) {
  return (
    <>
      <div style={{ marginBottom: '1.5rem' }}>
        <FilterBar
          sports={sports}
          cities={cities}
          initialValues={{
            sport: filters.sport,
            city: filters.city,
            date: dateParam,
            facility: filters.search,
          }}
          onFilterSubmit={onTopFilterSubmit}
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
              onChange={(e) => onUpdateFilter('search', e.target.value)}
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
              onChange={(e) => onUpdateFilter('area', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="f-venue" className="form-label">Venue Type</label>
            <select
              id="f-venue"
              className="form-control"
              value={filters.venue_type}
              onChange={(e) => onUpdateFilter('venue_type', e.target.value)}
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
              onChange={(e) => onUpdateFilter('min_price', e.target.value)}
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
              onChange={(e) => onUpdateFilter('max_price', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="f-rating" className="form-label">Min Rating</label>
            <select
              id="f-rating"
              className="form-control"
              value={filters.min_rating}
              onChange={(e) => onUpdateFilter('min_rating', e.target.value)}
            >
              <option value="">Any Rating</option>
              <option value="4">4.0+ Stars</option>
              <option value="3">3.0+ Stars</option>
            </select>
          </div>

          {activeFilterEntries.length > 0 && (
            <button type="button" className="btn btn-outline btn-sm" onClick={onClearFilters}>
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
              onClick={() => onUpdateFilter(k, '')}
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
    </>
  );
}
