import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dealsApi, groundsApi } from '../../services/arenaApi';
import DealsPromoGrid from '../../components/deals/DealsPromoGrid';

export default function DealsPage() {
  const [postType, setPostType] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  const { data: locations } = useQuery({ queryKey: ['locations'], queryFn: groundsApi.listLocations });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['all-public-deals', postType],
    queryFn: () => dealsApi.listPublicDeals({ page_size: 24, ...(postType ? { post_type: postType } : {}) }),
  });

  const rawPosts = data?.results || [];
  const posts = cityFilter ? rawPosts.filter((p) => p.ground_city === cityFilter) : rawPosts;
  const cities = locations?.cities || ['Rawalpindi', 'Islamabad', 'Lahore', 'Peshawar', 'Karachi'];

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div>
          <span className="section-eyebrow">Members-Only ArenaSlot Hub</span>
          <h1 className="section-title">Ground Updates &amp; Hot Deals</h1>
          <p className="section-subtitle">
            Grab 2+1 &amp; loyalty deals, venue updates, and instant owner discount offers.
          </p>
        </div>
      </div>

      <DealsPromoGrid
        posts={posts}
        cities={cities}
        postType={postType}
        cityFilter={cityFilter}
        onPostTypeChange={setPostType}
        onCityFilterChange={setCityFilter}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />
    </div>
  );
}
