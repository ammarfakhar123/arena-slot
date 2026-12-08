import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../../context/AuthContext';
import { getDashboardRouteForRole } from '../../../../utils/format';
import FeedMobileBar from '../../../../components/feed/FeedMobileBar';
import FeedLeftSidebar from '../../../../components/feed/FeedLeftSidebar';

export function FeedMobileSubPage() {
  const { user } = useAuth();
  const isPlayer = user?.role === 'player';
  const portalRoute = getDashboardRouteForRole(user?.role);

  return <FeedMobileBar user={user} isPlayer={isPlayer} portalRoute={portalRoute} />;
}

export function FeedSidebarSubPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isPlayer = user?.role === 'player';
  const portalRoute = getDashboardRouteForRole(user?.role);

  return (
    <FeedLeftSidebar
      user={user}
      isPlayer={isPlayer}
      portalRoute={portalRoute}
      onLogout={async () => {
        await logout();
        navigate('/login');
      }}
    />
  );
}
