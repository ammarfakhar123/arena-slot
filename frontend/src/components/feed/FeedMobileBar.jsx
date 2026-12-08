import { Link } from 'react-router-dom';
import { CalendarCheck, Compass, LayoutDashboard, MessageSquare, User } from 'lucide-react';

export default function FeedMobileBar({ user, isPlayer, portalRoute }) {
  return (
    <div className="as-mobile-only">
      <Link to="/profile" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
        <User size={13} /> Profile
      </Link>
      {(user?.role === 'ground_owner' || user?.role === 'host' || user?.role === 'admin') && (
        <Link to={portalRoute} className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
          <LayoutDashboard size={13} /> Portal
        </Link>
      )}
      <Link to="/messages" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
        <MessageSquare size={13} /> Chats
      </Link>
      {isPlayer && (
        <>
          <Link to="/grounds" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
            <Compass size={13} /> Grounds
          </Link>
          <Link to="/player/bookings" className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
            <CalendarCheck size={13} /> Bookings
          </Link>
        </>
      )}
    </div>
  );
}
