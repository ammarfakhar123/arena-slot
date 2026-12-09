import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import heroBg from '../../assets/images/hero-stadium-bg.jpg';
import heroPlayer from '../../assets/images/hero-player.png';

const TICKER_ITEMS = [
  'BECOME A REGULAR MEMBER AND GET EXCLUSIVE DISCOUNTS AND OFFERS',
  'BOOK 2 HOURS AND GET 1 HOUR FREE',
  '15 BOOKINGS AT SAME GROUND = 1 FREE SESSION',
  'CHAT WITH OWNERS FOR INSTANT COUPONS',
];

export default function HeroSection() {
  return (
    <section className="ds-hero">
      <div className="ds-hero-bg" aria-hidden="true">
        <img src={heroBg} alt="" className="ds-hero-bg-img" />
        <div className="ds-hero-overlay" />
      </div>

      <div className="container ds-hero-3col">
        {/* Left: Bold Condensed Display Headline + Copy */}
        <div className="ds-hero-left">
          <h1 className="ds-hero-headline">
            <span className="ds-headline-white">OWN</span>
            <span className="ds-headline-lime">THE</span>
            <span className="ds-headline-outline">PITCH</span>
          </h1>

          <p className="ds-hero-copy">
            Discover and reserve verified <strong>cricket, football, futsal, badminton, and padel</strong>{' '}
            arenas across Pakistan with real-time hourly slots and Easypaisa checkout.
          </p>
        </div>

        {/* Center: Cutout Player PNG */}
        <div className="ds-hero-center" aria-hidden="true">
          <img src={heroPlayer} alt="" className="ds-hero-player-img" />
        </div>

        {/* Right: Stacked Translucent Stat Cards + Bottom-Right CTA Row */}
        <div className="ds-hero-right-col">
          <div className="ds-hero-stats-col">
            <div className="ds-stat-glass">
              <strong className="ds-stat-value">200+</strong>
              <span className="ds-stat-label">Verified Grounds</span>
            </div>
            <div className="ds-stat-glass">
              <strong className="ds-stat-value">5+</strong>
              <span className="ds-stat-label">Sports Disciplines</span>
            </div>
            <div className="ds-stat-glass">
              <strong className="ds-stat-value">12K+</strong>
              <span className="ds-stat-label">Active Players</span>
            </div>
          </div>

          <div className="ds-hero-cta-row">
            <Link to="/grounds" className="ds-lime-cta">
              <span>Explore Arenas</span>
              <span className="ds-lime-cta-icon">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link to="/register?role=ground_owner" className="ds-white-pill-cta">
              <span>List Your Ground</span>
              <span className="ds-white-pill-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Lime Ticker Strip */}
      <div className="ds-ticker-bar" aria-hidden="true">
        <div className="ds-ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="ds-ticker-item">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
