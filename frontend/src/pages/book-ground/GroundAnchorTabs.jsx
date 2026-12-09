export default function GroundAnchorTabs({ hasDeals, activeAnchor, onSelect }) {
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'amenities', label: 'Amenities' },
    { id: 'booking-slots', label: 'Available Slots' },
    ...(hasDeals ? [{ id: 'deals', label: 'Deals' }] : []),
    { id: 'reviews', label: 'Reviews' },
  ];

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onSelect(tab.id)}
          className={`btn btn-sm ${activeAnchor === tab.id ? 'btn-navy' : 'btn-outline'}`}
          style={{ background: activeAnchor === tab.id ? 'var(--brand-navy)' : '#ffffff' }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
