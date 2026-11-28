import { BarChart3, CalendarClock, ShieldCheck } from 'lucide-react';
import goalNetImg from '../../assets/images/goal-net.png';

const OFFERS = [
  {
    icon: CalendarClock,
    title: 'PREMIUM COURT BOOKING',
    desc: 'Real-time hourly availability and instant confirmation. Reserve futsal, cricket, padel, golf, swimming, horse riding, or shooting ranges.',
  },
  {
    icon: ShieldCheck,
    title: 'SAAS OWNER & HOST PORTALS',
    desc: 'Ground Owners subscribe to list & manage venues, while assigned Hosts operate free under their Owner (individual Hosts subscribe independently).',
  },
  {
    icon: BarChart3,
    title: 'DEMAND & PRICING INSIGHTS',
    desc: 'Built-in historical demand forecasting and AI pricing suggestions help facility partners fill off-peak slots and maximize utilization.',
  },
];

export default function WhatWeOfferSection() {
  return (
    <section className="ds-offer-section">
      <div className="ds-offer-bg-art" aria-hidden="true" />
      <img src={goalNetImg} alt="" aria-hidden="true" className="ds-offer-net-img" />
      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="ds-section-head">
          <div className="ds-eyebrow-row">
            <span className="ds-eyebrow-bar" />
            <span className="ds-eyebrow-text">WHAT WE OFFER</span>
          </div>
          <h2 className="ds-offer-heading">
            BUILT FOR THE <span>BEAUTIFUL</span> GAME
          </h2>
        </div>

        <div className="ds-offer-grid">
          {OFFERS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="ds-offer-card">
                <div className="ds-offer-icon-ring">
                  <div className="ds-offer-icon-core">
                    <Icon size={24} color="#010120" strokeWidth={2.2} />
                  </div>
                </div>
                <h3 className="ds-offer-card-title">{item.title}</h3>
                <p className="ds-offer-card-desc">{item.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
