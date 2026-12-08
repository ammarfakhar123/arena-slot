import { Link } from 'react-router-dom';
import { Tag } from 'lucide-react';
import { formatDateShort } from '../../utils/format';

export default function FollowedDealsFeedSection({ feed }) {
  if (!feed?.length) return null;

  return (
    <section>
      <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Deals &amp; Updates from Followed Grounds</h2>
      <div className="deals-grid">
        {feed.map((post) => (
          <Link key={post.id} to={`/grounds/${post.ground}`} className="surface-card" style={{ padding: '1.1rem', display: 'grid', gap: '0.45rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 700, color: 'var(--brand-navy)' }}>
                <Tag size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                {post.promo_badge || post.post_type}
              </span>
              <span>{formatDateShort(post.created_at)}</span>
            </div>
            <strong style={{ fontSize: '1rem', color: 'var(--brand-navy)' }}>{post.title}</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{post.ground_name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
