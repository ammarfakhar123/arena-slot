import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Search, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { chatApi, groundsApi } from '../../services/arenaApi';
import VerifiedBadge from '../ui/VerifiedBadge';

export default function GlobalSearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const trimmed = query.trim();

  const { data: groundsRes } = useQuery({
    queryKey: ['global-search-grounds', trimmed],
    queryFn: () => groundsApi.searchGrounds({ search: trimmed, page_size: 4 }),
    enabled: trimmed.length >= 2,
  });

  const { data: people = [] } = useQuery({
    queryKey: ['global-search-people', trimmed],
    queryFn: () => chatApi.searchPeople(trimmed),
    enabled: trimmed.length >= 2,
  });

  const grounds = groundsRes?.results || [];
  const showDropdown = focused && trimmed.length >= 2;

  return (
    <div className="as-desktop-only" style={{ position: 'relative', width: '100%', maxWidth: 195, minWidth: 130, flexShrink: 1 }}>
      <Search size={14} style={{ position: 'absolute', left: 12, top: 11, color: 'var(--text-muted)', pointerEvents: 'none' }} />
      <input
        type="search"
        aria-label="Search ArenaSlot"
        placeholder="Search ArenaSlot"
        value={query}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 180)}
        onChange={(e) => setQuery(e.target.value)}
        style={{
          width: '100%',
          height: 36,
          borderRadius: '999px',
          border: '1px solid var(--border-neutral)',
          background: 'var(--bg-secondary)',
          padding: '0 0.85rem 0 2.1rem',
          fontSize: '0.84rem',
          color: 'var(--brand-navy)',
          outline: 'none',
        }}
      />

      {showDropdown && (
        <div
          className="as-user-dropdown"
          style={{
            left: 0,
            right: 'auto',
            width: 310,
            maxHeight: 340,
            overflowY: 'auto',
            padding: '0.45rem',
          }}
        >
          {grounds.length === 0 && people.length === 0 ? (
            <p style={{ margin: 0, padding: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
              No grounds or people found for &ldquo;{trimmed}&rdquo;
            </p>
          ) : (
            <>
              {grounds.length > 0 && (
                <>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)', padding: '0.25rem 0.5rem' }}>
                    GROUNDS
                  </div>
                  {grounds.map((g) => (
                    <button
                      key={`g-${g.id}`}
                      type="button"
                      className="as-dropdown-item"
                      onMouseDown={() => {
                        setQuery('');
                        navigate(`/grounds/${g.id}`);
                      }}
                    >
                      <MapPin size={14} color="var(--brand-lime)" />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.83rem', color: 'var(--brand-navy)' }}>
                          {g.name}
                          <VerifiedBadge badge={g.verified_badge} size={13} />
                        </strong>
                        <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{g.city}</span>
                      </div>
                    </button>
                  ))}
                </>
              )}

              {people.length > 0 && (
                <>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)', padding: '0.35rem 0.5rem 0.15rem' }}>
                    PEOPLE
                  </div>
                  {people.slice(0, 5).map((p) => (
                    <button
                      key={`u-${p.id}`}
                      type="button"
                      className="as-dropdown-item"
                      onMouseDown={() => {
                        setQuery('');
                        navigate(`/u/${p.id}`);
                      }}
                    >
                      <User size={14} color="var(--brand-navy)" />
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.83rem', color: 'var(--brand-navy)' }}>
                          {p.name}
                        </strong>
                        <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                          {p.role?.replace('_', ' ')} · View Profile
                        </span>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
