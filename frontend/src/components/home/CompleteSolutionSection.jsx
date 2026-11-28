import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import completeBg from '../../assets/images/complete-bg.jpg';

export default function CompleteSolutionSection() {
  return (
    <section className="ds-complete-banner">
      <div className="ds-complete-bg" aria-hidden="true">
        <img src={completeBg} alt="" loading="lazy" className="ds-complete-img" />
        <div className="ds-complete-overlay" />
      </div>

      <div className="container ds-complete-inner">
        <div className="ds-complete-left">
          <h2 className="ds-complete-headline">
            <span className="ds-headline-white">COMPLETE</span>
            <span className="ds-headline-lime">SOLUTION</span>
            <span className="ds-headline-outline">WITH ARENASLOT.</span>
          </h2>

          <div className="ds-complete-actions">
            <Link to="/register?role=ground_owner" className="ds-white-pill-cta">
              <span>List Your Ground</span>
              <span className="ds-white-pill-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>

        <Link to="/grounds" className="ds-circle-badge">
          <span>EXPLORE<br />ARENAS</span>
        </Link>
      </div>
    </section>
  );
}
