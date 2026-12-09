import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Compass,
  Heart,
  LayoutDashboard,
  Menu,
  Tag,
  User,
  X,
} from 'lucide-react';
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
  const [exploreOpen, setExploreOpen] = useState(false);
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

  useEffect(() => {
    setExploreOpen(false);
    setMenuOpen(false);
    setNotifOpen(false);
    setMsgOpen(false);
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
        <div className="as-brand-search-group">
          <Link to="/" className="as-brand" aria-label="ArenaSlot Home" onClick={() => setMobileOpen(false)}>
            <img
              src={isTransparent ? logoDarkBg : logoLightBg}
              alt="ArenaSlot"
              className="as-brand-logo"
            />
          </Link>
          {isAuthenticated && <HeaderSearch />}
        </div>

        {/* Show direct links when logged out; compact Explore toggle when logged in */}
        <nav className="as-nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>

          {!isAuthenticated ? (
            <>
              <NavLink to="/grounds" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
                Explore Grounds
              </NavLink>
              <NavLink to="/deals" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
                Deals &amp; Updates
              </NavLink>
            </>
          ) : (
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="as-explore-toggle"
                aria-expanded={exploreOpen}
                onClick={() => {
                  setExploreOpen((o) => !o);
                  setMenuOpen(false);
                  setNotifOpen(false);
                  setMsgOpen(false);
                }}
              >
                <Compass size={15} />
                <span>Explore</span>
                <ChevronDown size={14} />
              </button>

              {exploreOpen && (
                <div className="as-user-dropdown" style={{ left: 0, right: 'auto', minWidth: 215 }} role="menu">
                  <Link to="/grounds" className="as-dropdown-item" onClick={() => setExploreOpen(false)}>
                    <Compass size={15} color="var(--brand-lime)" />
                    Explore Grounds
                  </Link>
                  <Link to="/deals" className="as-dropdown-item" onClick={() => setExploreOpen(false)}>
                    <Tag size={15} color="var(--brand-lime)" />
                    Deals &amp; Updates
                  </Link>
                  {user?.role === 'player' && (
                    <>
                      <Link to="/player/bookings" className="as-dropdown-item" onClick={() => setExploreOpen(false)}>
                        <CalendarCheck size={15} color="var(--brand-lime)" />
                        My Bookings
                      </Link>
                      <Link to="/player/followed" className="as-dropdown-item" onClick={() => setExploreOpen(false)}>
                        <Heart size={15} color="var(--brand-lime)" />
                        Followed Grounds
                      </Link>
                    </>
                  )}
                  <Link to="/profile" className="as-dropdown-item" onClick={() => setExploreOpen(false)}>
                    <User size={15} color="var(--brand-lime)" />
                    My Profile
                  </Link>
                </div>
              )}
            </div>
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
                <Link
                  to={portalPath}
                  className="ds-lime-cta ds-lime-cta--nav as-desktop-only"
                  style={{
                    whiteSpace: 'nowrap',
                    padding: '0.46rem 1.05rem',
                    gap: '0.45rem',
                    marginRight: '0.25rem',
                  }}
                >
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
                  setExploreOpen(false);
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
                  setExploreOpen(false);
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
                  setExploreOpen(false);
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
