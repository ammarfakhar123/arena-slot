import GroundCard from '../../components/marketplace/GroundCard';
import { GroundGridSkeleton } from '../../components/ui/LoadingSkeleton';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Pagination from '../../components/ui/Pagination';

export default function SearchResultsSection({
  grounds,
  totalCount,
  page,
  isLoading,
  isError,
  onRetry,
  onClearFilters,
  onToggleFollow,
  followPending,
  onPageChange,
}) {
  return (
    <>
      <div style={{ marginBottom: '1rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        Showing <strong>{grounds.length}</strong> of <strong>{totalCount}</strong> approved venues
      </div>

      {isLoading ? (
        <GroundGridSkeleton count={8} />
      ) : isError ? (
        <ErrorState onRetry={onRetry} />
      ) : grounds.length === 0 ? (
        <EmptyState
          title="No matching grounds found"
          description="Try widening your city, sport, or PKR budget filters to see available venues."
          action={
            <button type="button" className="btn btn-primary" onClick={onClearFilters}>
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
                onToggleFollow={onToggleFollow}
                followPending={followPending}
              />
            ))}
          </div>
          <Pagination page={page} totalCount={totalCount} onPageChange={onPageChange} />
        </>
      )}
    </>
  );
}
