import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalSlotManager from '../../../../components/portal/PortalSlotManager';
import LoadingSkeleton from '../../../../components/ui/LoadingSkeleton';

export default function HostSlotsSubPage() {
  const { data: grounds = [], isLoading } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  if (isLoading) return <LoadingSkeleton height={240} />;
  return <PortalSlotManager grounds={grounds} isHost />;
}
