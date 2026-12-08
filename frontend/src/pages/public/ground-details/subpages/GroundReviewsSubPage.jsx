import { useQuery } from '@tanstack/react-query';
import { reviewsApi } from '../../../../services/arenaApi';
import GroundReviewsSection from '../../../../components/ground-details/GroundReviewsSection';

export default function GroundReviewsSubPage({ ground }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ['ground-reviews', String(ground.id)],
    queryFn: () => reviewsApi.listGroundReviews(ground.id),
    enabled: Boolean(ground?.id),
  });

  return <GroundReviewsSection ground={ground} reviews={reviews} />;
}
