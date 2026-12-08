import { useQuery } from '@tanstack/react-query';
import { dealsApi } from '../../../../services/arenaApi';
import DealsSection from '../../../../components/home/DealsSection';

export default function DealsSubPage() {
  const { data: dealsRes } = useQuery({
    queryKey: ['public-deals'],
    queryFn: () => dealsApi.listPublicDeals({ page_size: 4 }),
  });

  return <DealsSection deals={dealsRes?.results || []} />;
}
