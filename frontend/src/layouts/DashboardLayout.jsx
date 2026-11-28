import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import logoDarkImg from '../assets/logos/arenaslot-logo-dark.png';
import { useAuth } from '../context/AuthContext';
import './DashboardLayout.css';

export default function DashboardLayout({ portalTitle, navItems, groundSelector = null }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="as-dash-shell">
      {sidebarOpen && (
        <div className="as-dash-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <aside className={`as-dash-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label={`${portalTitle} navigation`}>
        <div className="as-dash-brand-row">
          <Link to="/" className="as-dash-brand-link">
            <img src={logoDarkImg} alt="ArenaSlot" style={{ height: 34, width: 'auto' }} />
          </Link>
          <button
            type="button"
            className="as-dash-close-btn"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="as-dash-portal-tag">{portalTitle}</div>

        <nav className="as-dash-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `as-dash-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="as-dash-sidebar-footer">
          <Link to="/grounds" className="as-dash-link subtle">
            <ExternalLink size={16} />
            <span>View Marketplace</span>
          </Link>
          <button type="button" className="as-dash-link danger" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      <div className="as-dash-main">
        <header className="as-dash-header">
          <div className="as-dash-header-left">
            <button
              type="button"
              className="as-dash-menu-btn"
              aria-label="Open sidebar"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <span className="as-dash-header-role">{portalTitle}</span>
            </div>
          </div>

          <div className="as-dash-header-right">
            {groundSelector}
            <div className="as-dash-user-chip">
              <span className="as-dash-user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
              <div className="as-dash-user-meta">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="as-dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
