import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, Home, LogOut, Menu, MessageSquare, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import logoDarkImg from '../assets/logos/arenaslot-logo-dark.png';
import { useAuth } from '../context/AuthContext';
import './DashboardLayout.css';

export default function DashboardLayout({ portalTitle, navItems, groundSelector = null }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="as-dash-shell">
      {sidebarOpen && (
        <div className="as-dash-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      <aside
        className={`as-dash-sidebar ${sidebarOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}
        aria-label={`${portalTitle} navigation`}
      >
        <div className="as-dash-brand-row">
          {!collapsed && (
            <Link to="/" className="as-dash-brand-link">
              <img src={logoDarkImg} alt="ArenaSlot" style={{ height: 34, width: 'auto' }} />
            </Link>
          )}
          <button
            type="button"
            className="as-dash-collapse-btn"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse to icons'}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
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
                title={item.label}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `as-dash-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="as-dash-sidebar-footer">
          <Link to="/grounds" title="View Marketplace" className="as-dash-link subtle">
            <ExternalLink size={16} style={{ flexShrink: 0 }} />
            <span>View Marketplace</span>
          </Link>
          <button type="button" title="Log Out" className="as-dash-link danger" onClick={handleLogout}>
            <LogOut size={16} style={{ flexShrink: 0 }} />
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span className="as-dash-header-role">{portalTitle}</span>
              <Link to="/" className="btn btn-outline btn-sm" style={{ minHeight: 32, padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}>
                <Home size={13} /> Community Feed Home
              </Link>
              <Link to="/messages" className="btn btn-outline btn-sm" style={{ minHeight: 32, padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}>
                <MessageSquare size={13} /> Messages &amp; Groups
              </Link>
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
