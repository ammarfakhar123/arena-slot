import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, CalendarClock, ShieldCheck, TrendingUp } from 'lucide-react';

const FEATURES = [
  { icon: CalendarClock, title: 'Live Slot Control', text: 'Open, block, or bulk-generate slots with zero overlap.' },
  { icon: ShieldCheck, title: 'Verified Bookings', text: 'Transactional locking prevents conflicting reservations.' },
  { icon: BarChart3, title: 'Earnings Ledger', text: 'Clear breakdown of gross revenue, commission & payouts.' },
  { icon: TrendingUp, title: 'Booking Analytics', text: 'See busy vs. off-peak slots and booking trends.' },
];

export default function OwnerCTASection() {
  return (
    <section className="section-padded">
      <div className="container">
        <div className="owner-cta-card">
          {/* BG decoration */}
          <div className="owner-cta-deco" aria-hidden="true" />

          <div className="owner-cta-left">
            <span className="owner-cta-eyebrow">For Sports Facility Owners</span>
            <h2 className="owner-cta-title">
              Run your sports ground without double-booking headaches
            </h2>
            <p className="owner-cta-desc">
              Publish your grounds, delegate operations to trusted hosts, monitor earnings,
              and track live booking analytics — all in one unified portal.
            </p>
            <div className="owner-cta-actions">
              <Link to="/register?role=ground_owner" className="btn btn-primary btn-lg">
                List Your Ground <ArrowRight size={17} />
              </Link>
              <Link to="/login" className="owner-cta-login">
                Owner Login →
              </Link>
            </div>
          </div>

          <div className="owner-cta-features">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="owner-feat-card">
                  <Icon size={20} color="var(--brand-lime)" />
                  <h4 className="owner-feat-title">{feat.title}</h4>
                  <p className="owner-feat-desc">{feat.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
