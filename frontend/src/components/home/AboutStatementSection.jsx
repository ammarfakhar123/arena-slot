import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import about1Img from '../../assets/images/about-1.jpg';
import about2Img from '../../assets/images/about-2.jpg';

export default function AboutStatementSection() {
  return (
    <section className="section-padded">
      <div className="container">
        <div className="ds-eyebrow-row" style={{ marginBottom: '0.6rem' }}>
          <span className="ds-eyebrow-bar" />
          <span className="ds-eyebrow-text dark">ABOUT ARENASLOT</span>
        </div>

        <h2 className="ds-about-statement">
          Across Pakistan,{' '}
          <span>we create the perfect environment for players</span>{' '}
          to discover verified grounds, reserve live slots &amp; play without hassle.
        </h2>

        <div className="ds-about-grid">
          <div className="ds-about-left">
            <p className="ds-about-copy">
              From late-night 5-aside futsal in Lahore and DHA Karachi to indoor padel and
              box cricket in Islamabad, ArenaSlot connects athletes, ground owners, and facility
              hosts on one unified booking platform.
            </p>
            <Link to="/grounds" className="ds-lime-cta">
              <span>Join &amp; Experience Us</span>
              <span className="ds-lime-cta-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>

          <div className="ds-about-imgs">
            <img
              src={about1Img}
              alt="Players competing in stadium"
              loading="lazy"
              className="ds-about-img"
            />
            <img
              src={about2Img}
              alt="Football on turf pitch"
              loading="lazy"
              className="ds-about-img"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
