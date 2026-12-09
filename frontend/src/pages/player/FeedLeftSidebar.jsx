import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, Compass, Heart, LayoutDashboard, LogOut, MessageSquare, ShieldCheck, Tag, User } from 'lucide-react';
import { authApi } from '../../services/arenaApi';
import VerifiedBadge from '../../components/ui/VerifiedBadge';

export default function FeedLeftSidebar({ user, isPlayer, portalRoute, onLogout }) {
  const { data: officialProfile } = useQuery({
    queryKey: ['official-profile'],
    queryFn: authApi.getOfficialProfile,
    staleTime: 60_000,
  });

  const navItems = [
    { to: '/profile', label: 'My Profile & Groups', icon: User },
    { to: '/grounds', label: 'Explore & Book Grounds', icon: Compass },
    ...(isPlayer
      ? [
          { to: '/player/bookings', label: 'My Bookings', icon: CalendarCheck },
          { to: '/player/followed', label: 'Followed Grounds', icon: Heart },
          { to: '/player/messages', label: 'Messages & Coupons', icon: MessageSquare },
        ]
      : []),
    { to: '/deals', label: 'Deals & Loyalty Hub', icon: Tag },
  ];

  return (
    <aside className="as-desktop-only" style={{ display: 'grid', gap: '1rem', position: 'sticky', top: '90px' }}>
      <div className="surface-card" style={{ padding: '1.2rem', display: 'grid', gap: '0.75rem' }}>
        <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', textDecoration: 'none' }}>
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={user.name}
              style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'var(--brand-lime)',
                color: '#ffffff',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
                fontSize: '1.05rem',
                flexShrink: 0,
              }}
            >
              {user?.name?.[0]?.toUpperCase() || 'P'}
            </span>
          )}
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--brand-navy)', fontSize: '0.96rem' }}>
              <span>{user?.name}</span>
              <VerifiedBadge badge={user?.verified_badge} size={14} />
            </strong>
            <span style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
              {user?.role?.replace('_', ' ')} · View Profile →
            </span>
          </div>
        </Link>

        <div style={{ display: 'grid', gap: '0.35rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-neutral)' }}>
          {(user?.role === 'ground_owner' || user?.role === 'host') && (
            <Link
              to={portalRoute}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.55rem 0.6rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                background: 'var(--brand-lime-soft)',
                color: 'var(--brand-navy)',
              }}
            >
              <LayoutDashboard size={16} color="var(--brand-lime)" />
              <span>{user.role === 'ground_owner' ? 'Open Owner Portal' : 'Open Host Portal'}</span>
            </Link>
          )}

          {officialProfile?.id && (
            <Link
              to={`/u/${officialProfile.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.55rem',
                padding: '0.5rem 0.6rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                background: '#f0f9ff',
                color: '#0369a1',
              }}
            >
              <ShieldCheck size={16} color="#0284c7" />
              <span>ArenaSlot Official</span>
              <VerifiedBadge badge="blue" size={14} />
            </Link>
          )}

          {navItems.map((nav) => {
            const Icon = nav.icon;
            return (
              <Link
                key={nav.to}
                to={nav.to}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  padding: '0.5rem 0.6rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: 'var(--brand-navy)',
                }}
              >
                <Icon size={16} color="var(--brand-lime)" />
                <span>{nav.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={onLogout}
            style={{
              marginTop: '0.35rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.5rem 0.6rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: 700,
              color: 'var(--error-text)',
              background: 'transparent',
              border: 'none',
              borderTop: '1px solid var(--border-neutral)',
              paddingTop: '0.75rem',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
            }}
          >
            <LogOut size={16} />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
