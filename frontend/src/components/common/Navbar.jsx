import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  CheckCheck,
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
import { dealsApi } from '../../services/arenaApi';
import { formatDateShort, getDashboardRouteForRole } from '../../utils/format';
import './Navbar.css';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['user-notifications'],
    queryFn: dealsApi.listNotifications,
    enabled: isAuthenticated,
    refetchInterval: 15000,
  });

  const markReadMutation = useMutation({
    mutationFn: (id = null) => dealsApi.markNotificationsRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user-notifications'] }),
  });

  const notifications = notifData?.results || [];
  const unreadCount = notifData?.unread_count || 0;

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const isTransparent = isHome && !scrolled && !mobileOpen;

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
        <Link to="/" className="as-brand" aria-label="ArenaSlot Home" onClick={() => setMobileOpen(false)}>
          <img
            src={isTransparent ? logoDarkBg : logoLightBg}
            alt="ArenaSlot"
            className="as-brand-logo"
          />
        </Link>

        <nav className="as-nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/grounds" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
            Explore Grounds
          </NavLink>
          <NavLink to="/sports" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
            Sports
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/deals" className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}>
              Deals &amp; Updates
            </NavLink>
          )}
          {isAuthenticated && user?.role === 'player' && (
            <>
              <NavLink
                to="/player/bookings"
                className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}
              >
                My Bookings
              </NavLink>
              <NavLink
                to="/player/followed"
                className={({ isActive }) => `as-nav-link ${isActive ? 'active' : ''}`}
              >
                Followed
              </NavLink>
            </>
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
              {(user?.role === 'ground_owner' || user?.role === 'host') && (
                <Link to={portalPath} className="ds-lime-cta ds-lime-cta--nav as-desktop-only">
                  <LayoutDashboard size={15} />
                  <span>{user.role === 'ground_owner' ? 'Owner Portal' : 'Host Portal'}</span>
                </Link>
              )}

              {/* User Notification Bell */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => {
                    setNotifOpen((o) => !o);
                    setMenuOpen(false);
                  }}
                  style={{
                    position: 'relative',
                    width: 38,
                    height: 38,
                    borderRadius: '999px',
                    border: '1px solid var(--border-neutral)',
                    background: '#ffffff',
                    color: 'var(--brand-navy)',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Bell size={17} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -4,
                        right: -4,
                        minWidth: 18,
                        height: 18,
                        borderRadius: '999px',
                        background: 'var(--brand-lime)',
                        color: '#ffffff',
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        display: 'grid',
                        placeItems: 'center',
                        paddingInline: 4,
                      }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    className="as-user-dropdown"
                    style={{ width: 'min(340px, 90vw)', right: 0, maxHeight: 400, overflowY: 'auto' }}
                  >
                    <div
                      style={{
                        padding: '0.55rem 0.75rem',
                        borderBottom: '1px solid var(--border-neutral)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <strong style={{ fontSize: '0.88rem', color: 'var(--brand-navy)' }}>
                        Notifications ({unreadCount} unread)
                      </strong>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markReadMutation.mutate(null)}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--brand-lime)',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <CheckCheck size={13} /> Mark all read
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p style={{ margin: 0, padding: '1rem', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          className="as-dropdown-item"
                          style={{
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            gap: '0.2rem',
                            background: n.is_read ? 'transparent' : 'var(--brand-lime-soft)',
                            borderBottom: '1px solid var(--border-neutral)',
                          }}
                          onClick={() => {
                            if (!n.is_read) markReadMutation.mutate(n.id);
                            setNotifOpen(false);
                            navigate(n.link || '/deals');
                          }}
                        >
                          <strong style={{ fontSize: '0.82rem', color: 'var(--brand-navy)' }}>{n.title}</strong>
                          <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>
                            {n.message}
                          </span>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {formatDateShort(n.created_at)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="as-user-trigger"
                aria-expanded={menuOpen}
                onClick={() => {
                  setMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
              >
                <span className="as-user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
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
            <NavLink to="/grounds" onClick={() => setMobileOpen(false)}>Explore Grounds</NavLink>
            <NavLink to="/sports" onClick={() => setMobileOpen(false)}>Sports</NavLink>
            {isAuthenticated && (
              <NavLink to="/deals" onClick={() => setMobileOpen(false)}>Deals &amp; Updates</NavLink>
            )}
            {isAuthenticated && user?.role === 'player' && (
              <>
                <NavLink to="/player/bookings" onClick={() => setMobileOpen(false)}>My Bookings</NavLink>
                <NavLink to="/player/followed" onClick={() => setMobileOpen(false)}>Followed Grounds</NavLink>
                <NavLink to="/player/profile" onClick={() => setMobileOpen(false)}>Profile Settings</NavLink>
              </>
            )}
            {isAuthenticated && (user?.role === 'ground_owner' || user?.role === 'host') && (
              <NavLink to={portalPath} onClick={() => setMobileOpen(false)}>
                {user.role === 'ground_owner' ? 'Owner Portal' : 'Host Portal'}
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
