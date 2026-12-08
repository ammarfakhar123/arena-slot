import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import SportsHeroSection from '../../../../components/sports/SportsHeroSection';

export default function SportsHeroSubPage() {
  const { data: sports = [] } = useQuery({
    queryKey: ['sports'],
    queryFn: groundsApi.listSports,
  });

  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: groundsApi.listLocations,
  });

  return <SportsHeroSection sports={sports} cities={locations?.cities || []} />;
}
