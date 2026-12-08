import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalRevenueView from '../../../../components/portal/PortalRevenueView';

export default function OwnerEarningsSubPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  return <PortalRevenueView grounds={grounds} />;
}
