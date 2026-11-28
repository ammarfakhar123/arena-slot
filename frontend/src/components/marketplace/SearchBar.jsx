import { useState } from 'react';
import { Calendar, MapPin, Search, Trophy } from 'lucide-react';
import { getTodayISO } from '../../utils/format';

export default function SearchBar({
  sports = [],
  cities = [],
  initialValues = {},
  onSearch,
  variant = 'hero',
}) {
  const [city, setCity] = useState(initialValues.city || '');
  const [sport, setSport] = useState(initialValues.sport || '');
  const [date, setDate] = useState(initialValues.date || getTodayISO());
  const [search, setSearch] = useState(initialValues.search || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ city, sport, date, search });
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search sports grounds"
      style={{
        background: '#ffffff',
        border: '1px solid var(--border-neutral)',
        borderRadius: '14px',
        padding: variant === 'hero' ? '0.65rem' : '0.75rem 1rem',
        boxShadow: variant === 'hero' ? 'var(--shadow-lg)' : 'var(--shadow-xs)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '0.6rem',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingInline: '0.5rem' }}>
        <MapPin size={17} color="var(--brand-lime-active)" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <label htmlFor="sb-city" className="sr-only">City</label>
          <select
            id="sb-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="form-control"
            style={{ border: 'none', paddingInline: 0, minHeight: 36, fontWeight: 600 }}
          >
            <option value="">All Cities (Pakistan)</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingInline: '0.5rem' }}>
        <Trophy size={17} color="var(--brand-lime-active)" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <label htmlFor="sb-sport" className="sr-only">Sport</label>
          <select
            id="sb-sport"
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            className="form-control"
            style={{ border: 'none', paddingInline: 0, minHeight: 36, fontWeight: 600 }}
          >
            <option value="">All Sports</option>
            {sports.map((s) => (
              <option key={s.id} value={s.slug}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingInline: '0.5rem' }}>
        <Calendar size={17} color="var(--brand-lime-active)" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <label htmlFor="sb-date" className="sr-only">Date</label>
          <input
            id="sb-date"
            type="date"
            min={getTodayISO()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="form-control"
            style={{ border: 'none', paddingInline: 0, minHeight: 36, fontWeight: 600 }}
          />
        </div>
      </div>

      {variant !== 'hero' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingInline: '0.5rem' }}>
          <Search size={17} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
          <label htmlFor="sb-query" className="sr-only">Ground or area name</label>
          <input
            id="sb-query"
            type="text"
            placeholder="Area or ground name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-control"
            style={{ border: 'none', paddingInline: 0, minHeight: 36 }}
          />
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
        <Search size={17} />
        Find Grounds
      </button>
    </form>
  );
}
