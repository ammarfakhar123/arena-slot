import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dealsApi, groundsApi } from '../../services/arenaApi';
import DealsHeaderSection from './DealsHeaderSection';
import DealsPromoGrid from './DealsPromoGrid';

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
      <DealsHeaderSection />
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
