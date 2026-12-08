import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import SportsCategorySection from '../../../../components/home/SportsCategorySection';

export default function SportsCategorySubPage() {
  const { data: sports = [] } = useQuery({
    queryKey: ['sports'],
    queryFn: groundsApi.listSports,
  });

  return <SportsCategorySection sports={sports} />;
}
