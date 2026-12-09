import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Lock, MapPin, UserPlus, X } from 'lucide-react';
import { authApi, followsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import VerifiedBadge from '../../components/ui/VerifiedBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

export default function ProfileConnectionsModal({
  isOpen,
  initialTab = 'following',
  onTabChange,
  onClose,
  userId,
  profileName,
}) {
  const { user: currentUser } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['user-connections', userId],
    queryFn: () => authApi.getUserConnections(userId),
    enabled: Boolean(isOpen && userId),
  });

  const followMutation = useMutation({
    mutationFn: (targetId) => followsApi.toggleUserFollow(targetId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['user-connections', userId] });
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast(res.followed ? 'Followed user!' : 'Unfollowed user.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not update follow status.'), 'error'),
  });

  if (!isOpen) return null;

  const followers = data?.followers || [];
  const followingUsers = data?.following_users || [];
  const followingGrounds = data?.following_grounds || [];
  const listToRender = initialTab === 'followers' ? followers : followingUsers;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1300,
        background: 'rgba(1, 1, 32, 0.58)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        className="surface-card"
        style={{ width: '100%', maxWidth: 480, maxHeight: '82vh', display: 'grid', gridTemplateRows: 'auto auto 1fr', overflow: 'hidden' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '1rem 1.2rem', borderBottom: '1px solid var(--border-neutral)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--brand-navy)' }}>
            {profileName ? `${profileName}'s Connections` : 'Connections'}
          </h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose} aria-label="Close modal">
            <X size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1.2rem', borderBottom: '1px solid var(--border-neutral)', background: 'var(--bg-secondary)' }}>
          <button
            type="button"
            className={`btn btn-sm ${initialTab === 'following' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => onTabChange('following')}
          >
            Following ({followingUsers.length}{followingGrounds.length > 0 ? ` + ${followingGrounds.length} Grounds` : ''})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${initialTab === 'followers' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => onTabChange('followers')}
          >
            Followers ({followers.length})
          </button>
        </div>

        <div style={{ padding: '1rem 1.2rem', overflowY: 'auto', display: 'grid', gap: '0.75rem', alignContent: 'start' }}>
          {isLoading ? (
            <LoadingSkeleton height={140} />
          ) : (
            <>
              {listToRender.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {initialTab === 'followers' ? 'No followers yet.' : 'Not following any users yet.'}
                </p>
              ) : (
                listToRender.map((person) => (
                  <div
                    key={person.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.5rem 0.65rem',
                      borderRadius: '10px',
                      border: '1px solid var(--border-neutral)',
                    }}
                  >
                    <Link
                      to={`/u/${person.id}`}
                      onClick={onClose}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', textDecoration: 'none', minWidth: 0, flex: 1 }}
                    >
                      {person.avatar_url ? (
                        <img
                          src={person.avatar_url}
                          alt={person.name}
                          style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                        />
                      ) : (
                        <span
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: '50%',
                            background: 'var(--brand-navy)',
                            color: '#fff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          {person.name?.[0]?.toUpperCase() || 'U'}
                        </span>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: 'var(--brand-navy)', fontWeight: 700, fontSize: '0.9rem' }}>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{person.name}</span>
                          <VerifiedBadge badge={person.verified_badge} size={14} />
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                          {person.is_official ? 'Official ArenaSlot' : person.role?.replace('_', ' ')}
                          {person.city ? ` · ${person.city}` : ''}
                        </div>
                      </div>
                    </Link>

                    {currentUser && person.id !== currentUser.id && (
                      person.is_mandatory ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.22rem',
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            color: '#0369a1',
                            background: '#f0f9ff',
                            padding: '0.22rem 0.55rem',
                            borderRadius: '999px',
                            border: '1px solid #bae6fd',
                            flexShrink: 0,
                          }}
                        >
                          <Lock size={11} /> Official
                        </span>
                      ) : (
                        <button
                          type="button"
                          className={`btn btn-sm ${person.is_followed_by_me ? 'btn-outline' : 'btn-primary'}`}
                          disabled={followMutation.isPending}
                          onClick={() => followMutation.mutate(person.id)}
                          style={{ flexShrink: 0 }}
                        >
                          {person.is_followed_by_me ? (
                            <><Check size={13} /> Following</>
                          ) : (
                            <><UserPlus size={13} /> Follow</>
                          )}
                        </button>
                      )
                    )}
                  </div>
                ))
              )}

              {initialTab === 'following' && followingGrounds.length > 0 && (
                <div style={{ display: 'grid', gap: '0.55rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-neutral)' }}>
                  <strong style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                    Followed Grounds ({followingGrounds.length})
                  </strong>
                  {followingGrounds.map((g) => (
                    <Link
                      key={g.id}
                      to={`/grounds/${g.id}`}
                      onClick={onClose}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.6rem',
                        padding: '0.5rem 0.65rem',
                        borderRadius: '10px',
                        border: '1px solid var(--border-neutral)',
                        textDecoration: 'none',
                        color: 'var(--brand-navy)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', minWidth: 0 }}>
                        <MapPin size={16} color="var(--brand-lime)" />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700, fontSize: '0.88rem' }}>
                            {g.name}
                            <VerifiedBadge badge={g.verified_badge} size={13} />
                          </div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                            {g.area}, {g.city}
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--brand-lime)' }}>View →</span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
