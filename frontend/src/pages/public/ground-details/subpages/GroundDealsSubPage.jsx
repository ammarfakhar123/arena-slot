import { useQuery } from '@tanstack/react-query';
import { dealsApi } from '../../../../services/arenaApi';
import GroundDealsSection from '../../../../components/ground-details/GroundDealsSection';

export default function GroundDealsSubPage({ groundId }) {
  const { data: dealsRes } = useQuery({
    queryKey: ['ground-deals', String(groundId)],
    queryFn: () => dealsApi.listPublicDeals({ ground: groundId }),
    enabled: Boolean(groundId),
  });

  return <GroundDealsSection deals={dealsRes?.results || []} />;
}
