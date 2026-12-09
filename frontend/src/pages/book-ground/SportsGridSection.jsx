import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function SportsGridSection({ sports, isLoading }) {
  if (isLoading) {
    return <LoadingSkeleton height={220} />;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.15rem' }}>
      {sports.map((sport) => (
        <Link
          key={sport.id}
          to={`/grounds?sport=${sport.slug}`}
          className="surface-card"
          style={{
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
            borderTop: '4px solid var(--brand-lime)',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{sport.name}</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', flex: 1 }}>
            {sport.description}
          </p>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, fontSize: '0.88rem', color: 'var(--brand-navy)' }}>
            Explore {sport.name} Venues <ArrowRight size={15} />
          </span>
        </Link>
      ))}
    </div>
  );
}
