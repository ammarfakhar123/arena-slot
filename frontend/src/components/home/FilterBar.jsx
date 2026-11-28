import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Dumbbell, MapPin, Search, Settings2 } from 'lucide-react';
import { getTodayISO } from '../../utils/format';

export default function FilterBar({
  sports = [],
  cities = [],
  initialValues = {},
  onFilterSubmit = null,
}) {
  const navigate = useNavigate();

  const [sport, setSport] = useState(initialValues.sport || '');
  const [city, setCity] = useState(initialValues.city || '');
  const [date, setDate] = useState(initialValues.date || '');
  const [facility, setFacility] = useState(initialValues.facility || '');

  useEffect(() => {
    setSport(initialValues.sport || '');
    setCity(initialValues.city || '');
    setDate(initialValues.date || '');
    setFacility(initialValues.facility || '');
  }, [initialValues.sport, initialValues.city, initialValues.date, initialValues.facility]);

  const defaultCities = cities.length > 0 ? cities : ['Lahore', 'Islamabad', 'Karachi', 'Rawalpindi', 'Wah Cantt'];

  const handleSearch = (e) => {
    e.preventDefault();
    if (onFilterSubmit) {
      onFilterSubmit({ sport, city, date, facility });
      return;
    }

    const params = new URLSearchParams();
    if (sport) params.set('sport', sport);
    if (city) params.set('city', city);
    if (date) params.set('date', date);
    if (facility) params.set('search', facility);

    navigate(`/grounds?${params.toString()}`);
  };

  return (
    <div className="filterbar-wrapper">
      <div className="filterbar-pill-container">
        <form onSubmit={handleSearch} className="filterbar-pill" aria-label="Filter arenas">
          <div className="filterbar-field">
            <label htmlFor="fb-sport" className="filterbar-field-label">
              <Dumbbell size={12} />
              SPORT
            </label>
            <select
              id="fb-sport"
              value={sport}
              onChange={(e) => setSport(e.target.value)}
              className="filterbar-field-select"
            >
              <option value="">All sports</option>
              {(sports.length > 0
                ? sports
                : [
                    { slug: 'cricket', name: 'Cricket' },
                    { slug: 'football', name: 'Football' },
                    { slug: 'futsal', name: 'Futsal' },
                    { slug: 'badminton', name: 'Badminton' },
                    { slug: 'padel', name: 'Padel' },
                    { slug: 'golf', name: 'Golf' },
                    { slug: 'swimming-pool', name: 'Swimming Pool' },
                    { slug: 'horse-riding', name: 'Horse Riding' },
                    { slug: 'shooting-range', name: 'Shooting Range' },
                  ]
              ).map((s) => (
                <option key={s.slug} value={s.slug}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="filterbar-divider" aria-hidden="true" />

          <div className="filterbar-field">
            <label htmlFor="fb-city" className="filterbar-field-label">
              <MapPin size={12} />
              WHERE
            </label>
            <select
              id="fb-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="filterbar-field-select"
            >
              <option value="">Search destinations</option>
              {defaultCities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="filterbar-divider" aria-hidden="true" />

          <div className="filterbar-field">
            <label htmlFor="fb-date" className="filterbar-field-label">
              <Calendar size={12} />
              WHEN
            </label>
            <input
              id="fb-date"
              type="date"
              min={getTodayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="filterbar-field-select"
            />
          </div>

          <div className="filterbar-divider" aria-hidden="true" />

          <div className="filterbar-field">
            <label htmlFor="fb-facility" className="filterbar-field-label">
              <Settings2 size={12} />
              FACILITIES
            </label>
            <select
              id="fb-facility"
              value={facility}
              onChange={(e) => setFacility(e.target.value)}
              className="filterbar-field-select"
            >
              <option value="">Any</option>
              <option value="Parking">Parking</option>
              <option value="Floodlights">Floodlights</option>
              <option value="Washrooms">Washrooms</option>
              <option value="Cafe">Cafe / Canteen</option>
              <option value="AC">Air Conditioned</option>
            </select>
          </div>

          <button type="submit" className="filterbar-search-btn" aria-label="Search grounds">
            <Search size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
