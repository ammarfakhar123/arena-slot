import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import GroundCard from '../marketplace/GroundCard';

export default function RecommendedSection({ recRes, onToggleFollow, followPending }) {
  if (!recRes?.results?.length) return null;

  return (
    <section className="section-padded">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              {recRes.mode === 'personalized' ? 'Tailored To Your Play History' : 'Curated Discovery'}
            </span>
            <h2 className="section-title">Recommended for You</h2>
            <p className="section-subtitle">{recRes.description}</p>
          </div>
          <Link to="/grounds" className="btn btn-outline btn-sm">
            Browse All <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grounds-grid-4">
          {recRes.results.map((item) => (
            <div key={item.ground.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <GroundCard
                ground={item.ground}
                onToggleFollow={onToggleFollow}
                followPending={followPending}
              />
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', paddingInline: '0.25rem' }}>
                {item.reason}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
