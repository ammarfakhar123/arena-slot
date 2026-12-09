import { Link } from 'react-router-dom';
import { Award, Calendar, Flame, Gift, ArrowRight, Tag } from 'lucide-react';
import { formatDateShort } from '../../utils/format';
import blogTurfImg from '../../assets/images/blog-turf.jpg';
import blogMatchImg from '../../assets/images/blog-match.jpg';
import blogCleatsImg from '../../assets/images/blog-cleats.jpg';
import turfBallsImg from '../../assets/images/turf-balls.jpg';

const LOCAL_DEAL_IMAGES = [blogTurfImg, blogMatchImg, blogCleatsImg, turfBallsImg];

const FEATURED_PROMOS = [
  {
    badge: '2+1 FREE DEAL',
    icon: Flame,
    title: 'Book 2 Hours, Get 1 Hour FREE',
    desc: 'Play 2 consecutive hours on participating Futsal & Box Cricket arenas and unlock your 3rd hour completely free!',
    cta: 'Claim on Grounds',
    to: '/grounds',
    highlight: true,
  },
  {
    badge: '15+1 LOYALTY REWARD',
    icon: Award,
    title: '15 Bookings at Same Ground = 1 FREE Session',
    desc: 'Follow your favorite ground and book 15 sessions there — automatically unlock your 16th hour free of charge!',
    cta: 'View Followed Grounds',
    to: '/player/followed',
    highlight: false,
  },
  {
    badge: 'GROUP & NIGHT OFFER',
    icon: Gift,
    title: 'Negotiate Custom Team Rates with Owners',
    desc: 'Chat directly with Ground Owners on any venue page to get exclusive % or PKR discount coupon codes for checkout.',
    cta: 'Explore Deals',
    to: '/deals',
    highlight: false,
  },
];

export default function DealsSection({ deals = [] }) {
  return (
    <section className="section-padded bg-secondary">
      <div className="container">
        <div className="ds-light-header">
          <div>
            <div className="ds-eyebrow-row">
              <span className="ds-eyebrow-bar" />
              <span className="ds-eyebrow-text dark">EXCLUSIVE OFFERS &amp; LOYALTY</span>
            </div>
            <h2 className="ds-light-heading">
              HOT DEALS &amp; <span>REWARDS</span>
            </h2>
          </div>
          <Link to="/deals" className="ds-lime-cta">
            <span>View All Deals</span>
            <span className="ds-lime-cta-icon">
              <ArrowRight size={15} />
            </span>
          </Link>
        </div>

        {/* Attractive Promo Cards (2+1 Free & 15 Bookings Loyalty) */}
        <div className="ds-promo-deals-grid" style={{ marginBottom: deals.length > 0 ? '2rem' : 0 }}>
          {FEATURED_PROMOS.map((promo) => {
            const Icon = promo.icon;
            return (
              <Link
                key={promo.title}
                to={promo.to}
                className={`ds-promo-deal-card ${promo.highlight ? 'ds-promo-deal-card--hot' : ''}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span className="ds-editorial-tag">
                    <Icon size={12} /> {promo.badge}
                  </span>
                  <ArrowRight size={16} />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>{promo.title}</h3>
                <p style={{ margin: 0, fontSize: '0.86rem', opacity: 0.85, lineHeight: 1.55 }}>{promo.desc}</p>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 'auto' }}>{promo.cta} →</span>
              </Link>
            );
          })}
        </div>

        {deals.length > 0 && (
          <div className="ds-editorial-list">
            {deals.map((post, idx) => (
              <article key={post.id} className="ds-editorial-row">
                <div className="ds-editorial-left">
                  <span className="ds-editorial-tag">
                    <Tag size={12} />
                    {post.promo_badge || (post.post_type === 'deal' ? 'Special Deal' : 'Venue Update')}
                  </span>
                  <h3 className="ds-editorial-title">{post.title}</h3>
                  <span className="ds-editorial-date">
                    <Calendar size={14} />
                    {post.created_at ? formatDateShort(post.created_at) : post.ground_city}
                  </span>
                </div>

                <div className="ds-editorial-media">
                  <img
                    src={LOCAL_DEAL_IMAGES[idx % LOCAL_DEAL_IMAGES.length]}
                    alt={post.ground_name}
                    loading="lazy"
                    className="ds-editorial-img"
                  />
                </div>

                <div className="ds-editorial-right">
                  <p className="ds-editorial-excerpt">{post.content}</p>
                  <div className="ds-editorial-meta-foot">
                    <span className="ds-editorial-venue">{post.ground_name} · {post.ground_city}</span>
                    <Link to={`/grounds/${post.ground}`} className="btn btn-navy btn-sm">
                      View Ground
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
