import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalCount, pageSize = 12, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginTop: '1.75rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-neutral)',
      }}
    >
      <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} results)
      </span>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={15} />
          Previous
        </button>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight size={15} />
        </button>
      </div>
    </nav>
  );
}
