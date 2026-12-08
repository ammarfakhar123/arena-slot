import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import SportsGridSection from '../../../../components/sports/SportsGridSection';

export default function SportsGridSubPage() {
  const { data: sports = [], isLoading } = useQuery({
    queryKey: ['sports'],
    queryFn: groundsApi.listSports,
  });

  return <SportsGridSection sports={sports} isLoading={isLoading} />;
}
