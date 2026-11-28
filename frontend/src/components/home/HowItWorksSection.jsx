import { Calendar, CreditCard, Search, Star } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: Search,
    title: 'Search & Compare Grounds',
    desc: 'Filter approved venues by city, sport, price per hour, and verified player ratings.',
    color: '#89C601',
  },
  {
    step: '02',
    icon: Calendar,
    title: 'Select an Available Slot',
    desc: 'Check live slot calendars synced directly with ground owners and host schedules.',
    color: '#3b82f6',
  },
  {
    step: '03',
    icon: CreditCard,
    title: 'Pay via Easypaisa',
    desc: 'Review your booking, pay securely via Easypaisa, and get instant confirmation.',
    color: '#f59e0b',
  },
  {
    step: '04',
    icon: Star,
    title: 'Play & Leave a Review',
    desc: 'Enjoy your session and leave a verified rating to help the community.',
    color: '#ec4899',
  },
];

export default function HowItWorksSection() {
  return (
    <section className="section-padded">
      <div className="container">
        <div className="section-header" style={{ justifyContent: 'center', textAlign: 'center', flexDirection: 'column', alignItems: 'center', marginBottom: '2.5rem' }}>
          <span className="section-eyebrow">Simple Booking Workflow</span>
          <h2 className="section-title">How ArenaSlot Works</h2>
          <p className="section-subtitle" style={{ maxWidth: 560 }}>
            From discovery to game day — it only takes a few clicks.
          </p>
        </div>

        <div className="how-grid">
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="how-card">
                <div className="how-card-icon" style={{ background: `${item.color}18`, border: `1px solid ${item.color}40` }}>
                  <Icon size={22} color={item.color} />
                </div>
                {idx < STEPS.length - 1 && <div className="how-connector" aria-hidden="true" />}
                <div className="how-step-num" style={{ color: item.color }}>{item.step}</div>
                <h3 className="how-card-title">{item.title}</h3>
                <p className="how-card-desc">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
