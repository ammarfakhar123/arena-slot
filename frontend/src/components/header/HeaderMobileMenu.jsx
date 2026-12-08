import { Link, NavLink } from 'react-router-dom';

export default function HeaderMobileMenu({ isOpen, isAuthenticated, user, portalPath, onClose, onLogout }) {
  if (!isOpen) return null;

  return (
    <div className="as-mobile-drawer">
      <div className="container as-mobile-drawer-inner">
        <NavLink to="/" end onClick={onClose}>Home</NavLink>
        {isAuthenticated && user?.role !== 'ground_owner' && (
          <NavLink to="/deals" onClick={onClose}>Deals &amp; Updates</NavLink>
        )}
        {user?.role !== 'ground_owner' && (
          <>
            <NavLink to="/grounds" onClick={onClose}>Explore Grounds</NavLink>
            <NavLink to="/sports" onClick={onClose}>Sports</NavLink>
          </>
        )}
        {isAuthenticated && (
          <>
            <NavLink to="/profile" onClick={onClose}>My Profile</NavLink>
            <NavLink to="/messages" onClick={onClose}>Messages &amp; Groups</NavLink>
          </>
        )}
        {isAuthenticated && user?.role === 'player' && (
          <NavLink to="/player/bookings" onClick={onClose}>My Bookings</NavLink>
        )}
        {isAuthenticated && (user?.role === 'ground_owner' || user?.role === 'host' || user?.role === 'admin') && (
          <NavLink to={portalPath} onClick={onClose}>
            {user.role === 'admin' ? 'Admin Portal' : user.role === 'ground_owner' ? 'Owner Portal' : 'Host Portal'}
          </NavLink>
        )}
        {!isAuthenticated ? (
          <div className="as-mobile-auth">
            <Link to="/register?role=ground_owner" className="btn btn-outline" onClick={onClose}>
              List Your Ground
            </Link>
            <Link to="/login" className="btn btn-outline" onClick={onClose}>
              Login
            </Link>
            <Link to="/register" className="btn btn-primary" onClick={onClose}>
              Get Started
            </Link>
          </div>
        ) : (
          <button type="button" className="btn btn-danger" onClick={onLogout}>
            Log Out
          </button>
        )}
      </div>
    </div>
  );
}
