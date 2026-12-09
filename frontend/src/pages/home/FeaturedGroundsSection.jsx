import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GroundCard from '../../components/marketplace/GroundCard';
import { GroundGridSkeleton } from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';

export default function FeaturedGroundsSection({
  grounds = [],
  sports = [],
  cities = [],
  selectedSport = '',
  selectedCity = '',
  onSportChange,
  onCityChange,
  isLoading,
  isError,
  onRetry,
  onToggleFollow,
  followPending,
}) {
  return (
    <section className="section-padded bg-secondary">
      <div className="container">
        <div className="ds-light-header">
          <div>
            <div className="ds-eyebrow-row">
              <span className="ds-eyebrow-bar" />
              <span className="ds-eyebrow-text dark">COURT BOOKING</span>
            </div>
            <h2 className="ds-light-heading">
              RESERVE YOUR <span>PITCH</span>
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem' }}>
            <select
              aria-label="Filter grounds by sport"
              className="form-control"
              style={{ width: 'auto', minWidth: 145, minHeight: 40, background: '#fff' }}
              value={selectedSport}
              onChange={(e) => onSportChange?.(e.target.value)}
            >
              <option value="">All Sports</option>
              {sports.map((sp) => (
                <option key={sp.slug} value={sp.slug}>
                  {sp.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter grounds by city"
              className="form-control"
              style={{ width: 'auto', minWidth: 145, minHeight: 40, background: '#fff' }}
              value={selectedCity}
              onChange={(e) => onCityChange?.(e.target.value)}
            >
              <option value="">All Cities</option>
              {(cities.length > 0 ? cities : ['Rawalpindi', 'Islamabad', 'Lahore', 'Peshawar', 'Karachi']).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <Link to="/grounds" className="ds-lime-cta">
              <span>View All Courts</span>
              <span className="ds-lime-cta-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>

        {isLoading ? (
          <GroundGridSkeleton count={8} />
        ) : isError ? (
          <ErrorState onRetry={onRetry} />
        ) : grounds.length === 0 ? (
          <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No approved grounds found for this filter.{' '}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ marginLeft: '0.5rem' }}
              onClick={() => {
                onSportChange?.('');
                onCityChange?.('');
              }}
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="grounds-grid-4">
            {grounds.map((ground) => (
              <GroundCard
                key={ground.id}
                ground={ground}
                onToggleFollow={onToggleFollow}
                followPending={followPending}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
