import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalSlotManager from '../../../../components/portal/PortalSlotManager';
import LoadingSkeleton from '../../../../components/ui/LoadingSkeleton';

export default function OwnerSlotsSubPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  return <PortalSlotManager grounds={grounds} />;
}
