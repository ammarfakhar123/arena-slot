import { useQuery } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import PortalBookingManager from '../../../../components/portal/PortalBookingManager';

export default function OwnerBookingsSubPage() {
  const { data: grounds = [] } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

  return <PortalBookingManager grounds={grounds} />;
}
