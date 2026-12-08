import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, Menu, X } from 'lucide-react';
import logoLightBg from '../../assets/logos/arenaslot-logo.png';
import logoDarkBg from '../../assets/logos/arenaslot-logo-dark.png';
import { useAuth } from '../../context/AuthContext';
import { getDashboardRouteForRole } from '../../utils/format';
import HeaderSearch from './HeaderSearch';
import HeaderMessages from './HeaderMessages';
import HeaderNotifications from './HeaderNotifications';
import HeaderUserMenu from './HeaderUserMenu';
import HeaderMobileMenu from './HeaderMobileMenu';
import './Header.css';

export default function Header() {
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
          {isAuthenticated && <HeaderSearch />}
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
            <NavLink to="/player/bookings" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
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

              <HeaderMessages
                isAuthenticated={isAuthenticated}
                isOpen={msgOpen}
                onToggle={() => {
                  setMsgOpen((o) => !o);
                  setNotifOpen(false);
                  setMenuOpen(false);
                }}
                onClose={() => setMsgOpen(false)}
              />

              <HeaderNotifications
                isAuthenticated={isAuthenticated}
                isOpen={notifOpen}
                onToggle={() => {
                  setNotifOpen((o) => !o);
                  setMsgOpen(false);
                  setMenuOpen(false);
                }}
                onClose={() => setNotifOpen(false)}
              />

              <HeaderUserMenu
                user={user}
                portalPath={portalPath}
                menuOpen={menuOpen}
                onToggle={() => {
                  setMenuOpen((o) => !o);
                  setNotifOpen(false);
                  setMsgOpen(false);
                }}
                onClose={() => setMenuOpen(false)}
                onLogout={handleLogout}
              />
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

      <HeaderMobileMenu
        isOpen={mobileOpen}
        isAuthenticated={isAuthenticated}
        user={user}
        portalPath={portalPath}
        onClose={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />
    </header>
  );
}
