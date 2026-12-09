import { Link } from 'react-router-dom';

const TABS = [
  { key: 'all', label: 'All Bookings' },
  { key: 'confirmed', label: 'Upcoming / Confirmed' },
  { key: 'awaiting_payment', label: 'Pending Payment' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function BookingsHeaderTabs({ activeTab, onTabChange }) {
  return (
    <>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Player Account</span>
          <h1 className="section-title">My Bookings</h1>
        </div>
        <Link to="/grounds" className="btn btn-primary btn-sm">
          Book Another Ground
        </Link>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`btn btn-sm ${activeTab === t.key ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => onTabChange(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </>
  );
}
