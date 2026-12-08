import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalDealsManager from '../../../../components/portal/PortalDealsManager';

export default function OwnerDealsSubPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  return <PortalDealsManager grounds={grounds} />;
}
