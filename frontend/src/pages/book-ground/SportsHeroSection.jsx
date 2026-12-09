import FilterBar from '../../components/marketplace/FilterBar.jsx';

export default function SportsHeroSection({ sports, cities }) {
  return (
    <>
      <div className="section-header">
        <div>
          <span className="section-eyebrow">Supported Sports</span>
          <h1 className="section-title">Browse by Sport Category</h1>
          <p className="section-subtitle">
            Select a sport to view approved grounds, live time slots, and PKR hourly rates.
          </p>
        </div>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <FilterBar sports={sports} cities={cities} />
      </div>
    </>
  );
}
