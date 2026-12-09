import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import heroStadiumImg from '../../assets/images/hero-stadium-bg.jpg';
import about1Img from '../../assets/images/about-1.jpg';
import completeBgImg from '../../assets/images/complete-bg.jpg';
import blogMatchImg from '../../assets/images/blog-match.jpg';

const FEATURED_CITIES = [
  { name: 'Rawalpindi', image: blogMatchImg, venues: 'Cricket · Futsal · Football' },
  { name: 'Islamabad', image: about1Img, venues: 'Padel · Badminton · Golf' },
  { name: 'Lahore', image: heroStadiumImg, venues: 'Turf · Box Cricket · Swimming' },
  { name: 'Peshawar', image: completeBgImg, venues: 'Football · Shooting · Riding' },
];

export default function LocationsSection() {
  return (
    <section className="section-padded">
      <div className="container">
        <div className="ds-light-header">
          <div>
            <div className="ds-eyebrow-row">
              <span className="ds-eyebrow-bar" />
              <span className="ds-eyebrow-text dark">CITIES ACROSS PAKISTAN</span>
            </div>
            <h2 className="ds-light-heading">
              EXPLORE BY <span>LOCATION</span>
            </h2>
          </div>
        </div>

        <div className="cities-grid-4">
          {FEATURED_CITIES.map((city) => (
            <Link
              key={city.name}
              to={`/grounds?city=${encodeURIComponent(city.name)}`}
              className="city-card"
            >
              <img
                src={city.image}
                alt={city.name}
                loading="lazy"
                className="city-card-img"
              />
              <div className="city-card-overlay" />
              <div className="city-card-label">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={15} color="var(--brand-lime)" />
                  <span>{city.name}</span>
                </div>
                <small style={{ display: 'block', fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 500, marginTop: '0.15rem' }}>
                  {city.venues}
                </small>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
