import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ReadyToPlaySection() {
  return (
    <section className="section-padded">
      <div className="container">
        <div className="ds-ready-card">
          <h2 className="ds-ready-title">Ready to Play?</h2>
          <p className="ds-ready-desc">
            Join thousands of players already using ArenaSlot across Pakistan. Book your next
            ground today and experience instant slot confirmation.
          </p>
          <Link to="/grounds" className="ds-white-pill-cta">
            <span>Book A Court Now</span>
            <span className="ds-white-pill-icon">
              <ArrowRight size={15} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
