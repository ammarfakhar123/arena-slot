import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dealsApi } from '../../services/arenaApi';
import { formatDateShort } from '../../utils/format';

export default function NotificationBell({ isAuthenticated, isOpen, onToggle, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        aria-label="Notifications"
        onClick={onToggle}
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

      {isOpen && (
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
                  onClose();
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
  );
}
