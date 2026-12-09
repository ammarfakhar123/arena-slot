import { Link } from 'react-router-dom';
import { Award } from 'lucide-react';

export default function LoyaltyRewardBanner() {
  return (
    <div
      className="surface-card"
      style={{
        padding: '1.25rem 1.5rem',
        background: 'var(--brand-navy)',
        color: '#ffffff',
        borderLeft: '5px solid var(--brand-lime)',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <span style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(137,198,1,0.18)', display: 'grid', placeItems: 'center', color: 'var(--brand-lime)' }}>
          <Award size={22} />
        </span>
        <div>
          <strong style={{ fontSize: '1.05rem', display: 'block' }}>
            15 + 1 Loyalty Reward — Book 15 Times at the Same Ground, Get 1 Session FREE!
          </strong>
          <span style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
            Follow your favorite venue below to track your 15-booking milestone and never miss their deals.
          </span>
        </div>
      </div>
      <Link to="/grounds" className="btn btn-primary btn-sm">
        Book &amp; Earn
      </Link>
    </div>
  );
}
