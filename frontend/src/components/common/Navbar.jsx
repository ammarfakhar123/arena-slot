import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  User,
  X,
} from 'lucide-react';
import logoLightBg from '../../assets/logos/arenaslot-logo.png';
import logoDarkBg from '../../assets/logos/arenaslot-logo-dark.png';
import { useAuth } from '../../context/AuthContext';
import { getDashboardRouteForRole } from '../../utils/format';
import GlobalSearchBar from './GlobalSearchBar';
import MessagesDropdown from './MessagesDropdown';
import NotificationBell from './NotificationBell';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [msgOpen, setMsgOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const isTransparent = !isAuthenticated && isHome && !scrolled && !mobileOpen;

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const portalPath = user ? getDashboardRouteForRole(user.role) : '/';

  return (
    <header className={`as-navbar ${isTransparent ? 'as-navbar--transparent' : 'as-navbar--solid'}`}>
      <div className="container as-navbar-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <Link to="/" className="as-brand" aria-label="ArenaSlot Home" onClick={() => setMobileOpen(false)}>
            <img
              src={isTransparent ? logoDarkBg : logoLightBg}
              alt="ArenaSlot"
              className="as-brand-logo"
            />
          </Link>
          {isAuthenticated && <GlobalSearchBar />}
        </div>

        <nav className="as-nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          {isAuthenticated && user?.role !== 'ground_owner' && (
            <NavLink to="/deals" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
              Deals &amp; Updates
            </NavLink>
          )}
          {user?.role !== 'ground_owner' && (
            <>
              <NavLink to="/grounds" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
                Explore Grounds
              </NavLink>
              <NavLink to="/sports" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
                Sports
              </NavLink>
            </>
          )}
          {isAuthenticated && user?.role === 'player' && (
            <NavLink
              to="/player/bookings"
              className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}
            >
              My Bookings
            </NavLink>
          )}
        </nav>

        <div className="as-nav-actions">
          {!isAuthenticated ? (
            <>
              <Link to="/login" className="as-nav-login-link as-desktop-only">
                Login
              </Link>
              <Link to="/register" className="ds-lime-cta ds-lime-cta--nav">
                <span>Get Started</span>
                <span className="ds-lime-cta-icon">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </>
          ) : (
            <div className="as-user-menu-wrap" style={{ gap: '0.5rem' }}>
              {(user?.role === 'ground_owner' || user?.role === 'host' || user?.role === 'admin') && (
                <Link to={portalPath} className="ds-lime-cta ds-lime-cta--nav as-desktop-only">
                  <LayoutDashboard size={15} />
                  <span>
                    {user.role === 'admin'
                      ? 'Admin Portal'
                      : user.role === 'ground_owner'
                        ? 'Owner Portal'
                        : 'Host Portal'}
                  </span>
                </Link>
              )}

              <MessagesDropdown
                isAuthenticated={isAuthenticated}
                isOpen={msgOpen}
                onToggle={() => {
                  setMsgOpen((o) => !o);
                  setNotifOpen(false);
                  setMenuOpen(false);
                }}
                onClose={() => setMsgOpen(false)}
              />

              <NotificationBell
                isAuthenticated={isAuthenticated}
                isOpen={notifOpen}
                onToggle={() => {
                  setNotifOpen((o) => !o);
                  setMsgOpen(false);
                  setMenuOpen(false);
                }}
                onClose={() => setNotifOpen(false)}
              />

              <button
                type="button"
                className="as-user-trigger"
                aria-expanded={menuOpen}
                onClick={() => {
                  setMenuOpen((o) => !o);
                  setNotifOpen(false);
                  setMsgOpen(false);
                }}
              >
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt={user.name}
                    className="as-user-avatar"
                    style={{ objectFit: 'cover' }}
                  />
                ) : (
                  <span className="as-user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
                )}
                <span className="as-user-name">{user?.name}</span>
                <ChevronDown size={15} />
              </button>
              {menuOpen && (
                <div className="as-user-dropdown" role="menu">
                  <div className="as-dropdown-meta">
                    <strong>{user?.name}</strong>
                    <span>{user?.role?.replace('_', ' ')}</span>
                  </div>
                  {user?.role === 'player' ? (
                    <>
                      <Link to="/player/bookings" className="as-dropdown-item" onClick={() => setMenuOpen(false)}>
                        <CalendarCheck size={15} />
                        My Bookings
                      </Link>
                      <Link to="/player/followed" className="as-dropdown-item" onClick={() => setMenuOpen(false)}>
                        <Heart size={15} />
                        Followed Grounds
                      </Link>
                      <Link to="/player/messages" className="as-dropdown-item" onClick={() => setMenuOpen(false)}>
                        <MessageSquare size={15} />
                        Messages &amp; Coupons
                      </Link>
                      <Link to="/player/profile" className="as-dropdown-item" onClick={() => setMenuOpen(false)}>
                        <User size={15} />
                        Profile Settings
                      </Link>
                    </>
                  ) : (
                    <Link to={portalPath} className="as-dropdown-item" onClick={() => setMenuOpen(false)}>
                      <LayoutDashboard size={15} />
                      Open Dashboard
                    </Link>
                  )}
                  <button type="button" className="as-dropdown-item danger" onClick={handleLogout}>
                    <LogOut size={15} />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="as-mobile-toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="as-mobile-drawer">
          <div className="container as-mobile-drawer-inner">
            <NavLink to="/" end onClick={() => setMobileOpen(false)}>Home</NavLink>
            {isAuthenticated && user?.role !== 'ground_owner' && (
              <NavLink to="/deals" onClick={() => setMobileOpen(false)}>Deals &amp; Updates</NavLink>
            )}
            {user?.role !== 'ground_owner' && (
              <>
                <NavLink to="/grounds" onClick={() => setMobileOpen(false)}>Explore Grounds</NavLink>
                <NavLink to="/sports" onClick={() => setMobileOpen(false)}>Sports</NavLink>
              </>
            )}
            {isAuthenticated && (
              <>
                <NavLink to="/profile" onClick={() => setMobileOpen(false)}>My Profile</NavLink>
                <NavLink to="/messages" onClick={() => setMobileOpen(false)}>Messages &amp; Groups</NavLink>
              </>
            )}
            {isAuthenticated && user?.role === 'player' && (
              <NavLink to="/player/bookings" onClick={() => setMobileOpen(false)}>My Bookings</NavLink>
            )}
            {isAuthenticated && (user?.role === 'ground_owner' || user?.role === 'host' || user?.role === 'admin') && (
              <NavLink to={portalPath} onClick={() => setMobileOpen(false)}>
                {user.role === 'admin' ? 'Admin Portal' : user.role === 'ground_owner' ? 'Owner Portal' : 'Host Portal'}
              </NavLink>
            )}
            {!isAuthenticated ? (
              <div className="as-mobile-auth">
                <Link to="/register?role=ground_owner" className="btn btn-outline" onClick={() => setMobileOpen(false)}>
                  List Your Ground
                </Link>
                <Link to="/login" className="btn btn-outline" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary" onClick={() => setMobileOpen(false)}>
                  Get Started
                </Link>
              </div>
            ) : (
              <button type="button" className="btn btn-danger" onClick={handleLogout}>
                Log Out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
