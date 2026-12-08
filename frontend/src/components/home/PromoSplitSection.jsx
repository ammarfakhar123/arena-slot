import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import sportPadelImg from '../../assets/images/sport-padel.jpg';

export default function PromoSplitSection() {
  return (
    <section className="section-padded">
      <div className="container">
        <div className="promo-split-card">
          <div className="promo-split-left">
            <span className="section-eyebrow">Built For Serious Play</span>
            <h2 className="promo-split-title">Take Your Game To The Next Level</h2>
            <p className="promo-split-text">
              Whether it is a late-night 5v5 futsal match under floodlights, weekend box cricket
              with your squad, or competitive padel sessions — ArenaSlot gives you verified
              turfs, transparent PKR pricing, and instant confirmation.
            </p>
            <Link to="/sports" className="btn btn-navy btn-lg" style={{ width: 'fit-content' }}>
              Explore Sports <ArrowRight size={16} />
            </Link>
          </div>

          <div className="promo-split-ribbon" aria-hidden="true">
            <span>Cricket</span>
            <span className="promo-ribbon-dot" />
            <span>Futsal</span>
            <span className="promo-ribbon-dot" />
            <span>Padel</span>
            <span className="promo-ribbon-dot" />
            <span>Football</span>
          </div>

          <div className="promo-split-media">
            <img
              src={sportPadelImg}
              alt="Player competing on court"
              loading="lazy"
              className="promo-split-img"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
