import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalDealsManager from '../../../../components/portal/PortalDealsManager';

export default function HostDealsSubPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['host-assigned-grounds'],
    queryFn: groundsApi.listAssignedGrounds,
  });

  return <PortalDealsManager grounds={grounds} />;
}
