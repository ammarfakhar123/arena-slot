import { Link } from 'react-router-dom';
import { CalendarCheck, ChevronDown, Heart, LayoutDashboard, LogOut, MessageSquare, User } from 'lucide-react';
import VerifiedBadge from '../ui/VerifiedBadge';

export default function HeaderUserMenu({ user, portalPath, menuOpen, onToggle, onClose, onLogout }) {
  return (
    <>
      <button
        type="button"
        className="as-user-trigger"
        aria-expanded={menuOpen}
        onClick={onToggle}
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
        <span className="as-user-name" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
          <span>{user?.name}</span>
          <VerifiedBadge badge={user?.verified_badge} size={13} />
        </span>
        <ChevronDown size={15} />
      </button>

      {menuOpen && (
        <div className="as-user-dropdown" role="menu">
          <div className="as-dropdown-meta">
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              {user?.name}
              <VerifiedBadge badge={user?.verified_badge} size={14} />
            </strong>
            <span>{user?.role?.replace('_', ' ')}</span>
          </div>

          <Link to="/profile" className="as-dropdown-item" onClick={onClose}>
            <User size={15} />
            My Profile &amp; Verification
          </Link>

          {user?.role === 'player' ? (
            <>
              <Link to="/player/bookings" className="as-dropdown-item" onClick={onClose}>
                <CalendarCheck size={15} />
                My Bookings
              </Link>
              <Link to="/player/followed" className="as-dropdown-item" onClick={onClose}>
                <Heart size={15} />
                Followed Grounds
              </Link>
              <Link to="/player/messages" className="as-dropdown-item" onClick={onClose}>
                <MessageSquare size={15} />
                Messages &amp; Coupons
              </Link>
            </>
          ) : (
            <Link to={portalPath} className="as-dropdown-item" onClick={onClose}>
              <LayoutDashboard size={15} />
              Open Dashboard
            </Link>
          )}
          <button type="button" className="as-dropdown-item danger" onClick={onLogout}>
            <LogOut size={15} />
            Log Out
          </button>
        </div>
      )}
    </>
  );
}
