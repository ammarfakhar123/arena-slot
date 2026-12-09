import { Link } from 'react-router-dom';
import { Award, Flame, Gift, Tag } from 'lucide-react';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import { formatDateShort } from '../../utils/format';

export default function DealsPromoGrid({
  posts = [],
  cities = [],
  postType,
  cityFilter,
  onPostTypeChange,
  onCityFilterChange,
  isLoading,
  isError,
  onRetry,
}) {
  return (
    <>
      <div className="ds-promo-deals-grid" style={{ marginBottom: '2rem' }}>
        <div className="ds-promo-deal-card ds-promo-deal-card--hot">
          <span className="ds-editorial-tag"><Flame size={12} /> 2+1 FREE DEAL</span>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Book 2 Hours, Get 1 Hour FREE</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', opacity: 0.85 }}>
            Select up to 3 hours on eligible grounds or request a 2+1 coupon in owner chat.
          </p>
        </div>
        <div className="ds-promo-deal-card">
          <span className="ds-editorial-tag"><Award size={12} /> 15+1 LOYALTY</span>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>15 Bookings at Same Ground = 1 FREE</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Follow your favorite venue and track your 15 bookings toward a free session.
          </p>
        </div>
        <div className="ds-promo-deal-card">
          <span className="ds-editorial-tag"><Gift size={12} /> NEGOTIATE</span>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Instant Owner Discount Coupons</h3>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Message Ground Owners directly and apply their coupon code on checkout.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center', marginBottom: '1.5rem' }}>
        {[
          { value: '', label: 'All Posts' },
          { value: 'deal', label: 'Special Deals' },
          { value: 'update', label: 'Venue Updates' },
        ].map((tab) => (
          <button
            key={tab.value || 'all'}
            type="button"
            className={`btn btn-sm ${postType === tab.value ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => onPostTypeChange(tab.value)}
          >
            {tab.label}
          </button>
        ))}

        <select
          aria-label="Filter deals by city"
          className="form-control"
          style={{ width: 'auto', minWidth: 160, marginLeft: 'auto' }}
          value={cityFilter}
          onChange={(e) => onCityFilterChange(e.target.value)}
        >
          <option value="">All Cities</option>
          {cities.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <LoadingSkeleton height={220} />
      ) : isError ? (
        <ErrorState onRetry={onRetry} />
      ) : posts.length === 0 ? (
        <EmptyState title="No deals or updates match this filter" description="Try another city or post type." />
      ) : (
        <div className="deals-grid">
          {posts.map((post) => (
            <article key={post.id} className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  style={{
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '5px',
                    background: post.post_type === 'deal' ? 'var(--brand-lime-soft)' : 'var(--info-bg)',
                    color: post.post_type === 'deal' ? 'var(--brand-navy)' : 'var(--info-text)',
                  }}
                >
                  <Tag size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                  {post.promo_badge || post.post_type}
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {formatDateShort(post.created_at)}
                </span>
              </div>
              <h2 style={{ margin: 0, fontSize: '1.08rem' }}>{post.title}</h2>
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', flex: 1 }}>
                {post.content}
              </p>
              <div style={{ paddingTop: '0.6rem', borderTop: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {post.ground_name} ({post.ground_city})
                </span>
                <Link to={`/grounds/${post.ground}`} className="btn btn-primary btn-sm">
                  View Ground
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
