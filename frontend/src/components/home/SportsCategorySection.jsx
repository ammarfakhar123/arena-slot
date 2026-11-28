import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import blogTurfImg from '../../assets/images/blog-turf.jpg';
import completeBgImg from '../../assets/images/complete-bg.jpg';
import sportFutsalImg from '../../assets/images/sport-futsal.jpg';

const SPORT_VISUALS = {
  cricket: {
    image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80',
    tagline: 'Outdoor pitches & indoor box nets',
    color: '#22c55e',
  },
  football: {
    image: completeBgImg,
    tagline: 'Floodlit 7v7, 9v9 & full turf fields',
    color: '#3b82f6',
  },
  futsal: {
    image: sportFutsalImg,
    tagline: 'High-tempo 5v5 astro-turf courts',
    color: '#f59e0b',
  },
  badminton: {
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    tagline: 'Air-conditioned wooden & synthetic courts',
    color: '#8b5cf6',
  },
  padel: {
    image: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=800&q=80',
    tagline: 'Panoramic glass courts across major cities',
    color: '#ec4899',
  },
  golf: {
    image: 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?auto=format&fit=crop&w=800&q=80',
    tagline: 'Championship greens & driving ranges',
    color: '#10b981',
  },
  'swimming-pool': {
    image: 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=800&q=80',
    tagline: 'Heated lap pools & aquatic clubs',
    color: '#06b6d4',
  },
  'horse-riding': {
    image: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=800&q=80',
    tagline: 'Equestrian arenas & riding clubs',
    color: '#d97706',
  },
  'shooting-range': {
    image: blogTurfImg,
    tagline: 'Precision target & skeet ranges',
    color: '#ef4444',
  },
};

const EXTRA_SPORTS = [
  { id: 'golf', name: 'Golf', slug: 'golf' },
  { id: 'swimming-pool', name: 'Swimming Pool', slug: 'swimming-pool' },
  { id: 'horse-riding', name: 'Horse Riding', slug: 'horse-riding' },
  { id: 'shooting-range', name: 'Shooting Range', slug: 'shooting-range' },
];

const DEFAULT_SPORTS = [
  { id: 1, name: 'Cricket', slug: 'cricket' },
  { id: 2, name: 'Football', slug: 'football' },
  { id: 3, name: 'Futsal', slug: 'futsal' },
  { id: 4, name: 'Badminton', slug: 'badminton' },
  { id: 5, name: 'Padel', slug: 'padel' },
  ...EXTRA_SPORTS,
];

export default function SportsCategorySection({ sports = [] }) {
  const viewportRef = useRef(null);
  const [manualOffset, setManualOffset] = useState(0);

  const existingSlugs = new Set(sports.map((s) => s.slug));
  const mergedSports =
    sports.length > 0
      ? [...sports, ...EXTRA_SPORTS.filter((ex) => !existingSlugs.has(ex.slug))]
      : DEFAULT_SPORTS;

  const loopItems = [...mergedSports, ...mergedSports];

  const handleManualSlide = (dir) => {
    setManualOffset((prev) => {
      const next = prev + dir * 240;
      if (next > 0) return -((mergedSports.length - 1) * 240);
      if (Math.abs(next) >= mergedSports.length * 240) return 0;
      return next;
    });
  };

  return (
    <section className="section-padded" style={{ overflow: 'hidden' }}>
      <div className="container">
        <div className="ds-light-header">
          <div>
            <div className="ds-eyebrow-row">
              <span className="ds-eyebrow-bar" />
              <span className="ds-eyebrow-text dark">PICK YOUR DISCIPLINE</span>
            </div>
            <h2 className="ds-light-heading">
              EXPLORE BY <span>SPORT</span>
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              className="ds-carousel-nav-btn"
              aria-label="Previous sports"
              onClick={() => handleManualSlide(1)}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="ds-carousel-nav-btn"
              aria-label="Next sports"
              onClick={() => handleManualSlide(-1)}
            >
              <ChevronRight size={18} />
            </button>
            <Link to="/sports" className="ds-lime-cta">
              <span>All Sports</span>
              <span className="ds-lime-cta-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>

        <div ref={viewportRef} className="sports-marquee-viewport">
          <div
            className="sports-marquee-track"
            style={manualOffset !== 0 ? { marginLeft: `${manualOffset}px`, transition: 'margin-left 300ms ease' } : undefined}
          >
            {loopItems.map((sp, idx) => {
              const visual = SPORT_VISUALS[sp.slug] || SPORT_VISUALS.futsal;
              return (
                <Link
                  key={`${sp.slug}-${idx}`}
                  to={`/grounds?sport=${sp.slug}`}
                  className="sport-card sport-card--loop"
                >
                  <img
                    src={visual.image}
                    alt={sp.name}
                    loading="lazy"
                    className="sport-card-img"
                  />
                  <div className="sport-card-overlay" />
                  <div className="sport-card-content">
                    <span
                      className="sport-card-dot"
                      style={{ background: visual.color }}
                    />
                    <h3 className="sport-card-title">{sp.name}</h3>
                    <p className="sport-card-sub">{visual.tagline}</p>
                  </div>
                  <div className="sport-card-arrow">
                    <ArrowRight size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
