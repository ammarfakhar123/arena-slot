const FEED_FILTERS = [
  { key: 'all', label: 'All Feed' },
  { key: 'ground_owner', label: 'Ground Owners' },
  { key: 'player', label: 'Players' },
  { key: 'media', label: 'Reels & Photos' },
  { key: 'poll', label: 'Polls' },
];

export default function FeedFilterTabs({ activeFilter, onChange }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
      {FEED_FILTERS.map((f) => (
        <button
          key={f.key}
          type="button"
          className={`btn btn-sm ${activeFilter === f.key ? 'btn-navy' : 'btn-outline'}`}
          onClick={() => onChange(f.key)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
