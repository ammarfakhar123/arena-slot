import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../services/arenaApi';
import SportsHeroSection from './SportsHeroSection';
import SportsGridSection from './SportsGridSection';

export default function SportsPage() {
  const { data: sports = [], isLoading } = useQuery({
    queryKey: ['sports'],
    queryFn: groundsApi.listSports,
  });

  const { data: locations } = useQuery({
    queryKey: ['locations'],
    queryFn: groundsApi.listLocations,
  });

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <SportsHeroSection sports={sports} cities={locations?.cities || []} />
      <SportsGridSection sports={sports} isLoading={isLoading} />
    </div>
  );
}
