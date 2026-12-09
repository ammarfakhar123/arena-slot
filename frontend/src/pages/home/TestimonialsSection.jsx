import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const TESTIMONIALS = [
  {
    name: 'Hamza Tariq',
    city: 'Lahore',
    quote:
      'Booking our Friday night futsal slot in DHA used to take ten calls. Now our whole squad checks live availability and pays in under a minute.',
  },
  {
    name: 'Zainab Malik',
    city: 'Islamabad',
    quote:
      'Seeing verified player ratings, floodlight facilities, and exact hourly PKR rates before booking makes choosing a padel court effortless.',
  },
  {
    name: 'Usman Qureshi',
    city: 'Karachi',
    quote:
      'Since listing our indoor cricket nets on ArenaSlot, double-bookings dropped to zero and our afternoon slots fill up consistently.',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="ds-offer-section">
      <div className="ds-offer-bg-art" aria-hidden="true" />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="ds-testimonial-head">
          <div className="ds-eyebrow-row" style={{ justifyContent: 'center' }}>
            <span className="ds-eyebrow-bar" />
            <span className="ds-eyebrow-text">COMMUNITY LOVE</span>
          </div>
          <h2 className="ds-offer-heading" style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            PLAYERS WHO <span>TRUST</span> US
          </h2>
          <Link to="/grounds" className="ds-lime-cta">
            <span>Explore Verified Arenas</span>
            <span className="ds-lime-cta-icon">
              <ArrowRight size={15} />
            </span>
          </Link>
        </div>

        <div className="ds-testimonial-grid">
          {TESTIMONIALS.map((item) => (
            <article key={item.name} className="ds-testimonial-card">
              <div className="ds-testimonial-avatar">
                {item.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <p className="ds-testimonial-quote">&ldquo;{item.quote}&rdquo;</p>
              <div className="ds-testimonial-divider" />
              <strong className="ds-testimonial-name">{item.name}</strong>
              <span className="ds-testimonial-city">{item.city}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
