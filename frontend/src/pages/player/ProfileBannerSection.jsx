import { Camera, Check, Edit3, Lock, MessageSquare, ShieldCheck, UserPlus } from 'lucide-react';
import VerifiedBadge from '../../components/ui/VerifiedBadge';

export default function ProfileBannerSection({
  profileUser,
  isOwnProfile,
  postsCount,
  reelsCount,
  repostsCount,
  editOpen,
  onToggleEdit,
  onOpenVerify,
  onAvatarChange,
  onCoverChange,
  onToggleFollow,
  followPending,
  onStartMessage,
  onOpenConnections,
}) {
  const coverBg = profileUser?.cover_url
    ? `url("${profileUser.cover_url}") center/cover no-repeat`
    : 'linear-gradient(135deg, #010120 0%, #101f4b 60%, #4b7200 100%)';

  return (
    <div className="surface-card" style={{ overflow: 'hidden' }}>
      {/* Facebook-style Cover Banner */}
      <div style={{ position: 'relative', height: 210, background: coverBg }}>
        {isOwnProfile && (
          <label
            style={{
              position: 'absolute',
              right: 16,
              bottom: 14,
              background: 'rgba(1, 1, 32, 0.78)',
              color: '#ffffff',
              padding: '0.45rem 0.85rem',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: 'pointer',
              border: '1px solid rgba(255,255,255,0.22)',
            }}
          >
            <Camera size={15} /> Change Cover
            <input type="file" accept="image/*" hidden onChange={onCoverChange} />
          </label>
        )}
      </div>

      {/* Overlapping Circular Avatar + Name + Verified Tick + Actions */}
      <div style={{ padding: '0 1.75rem 1.5rem', display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginTop: -56 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: '1.15rem' }}>
            <div style={{ position: 'relative', width: 132, height: 132, flexShrink: 0 }}>
              {profileUser?.avatar_url ? (
                <img
                  src={profileUser.avatar_url}
                  alt={profileUser.name}
                  style={{
                    width: 132,
                    height: 132,
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '4px solid #ffffff',
                    boxShadow: 'var(--shadow-md)',
                    background: '#ffffff',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 132,
                    height: 132,
                    borderRadius: '50%',
                    background: 'var(--brand-navy)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '2.6rem',
                    fontWeight: 800,
                    border: '4px solid #ffffff',
                    boxShadow: 'var(--shadow-md)',
                  }}
                >
                  {profileUser?.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              {isOwnProfile && (
                <label
                  title="Change Profile Picture"
                  style={{
                    position: 'absolute',
                    right: 4,
                    bottom: 4,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: 'var(--brand-lime)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    border: '2px solid #ffffff',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  <Camera size={16} />
                  <input type="file" accept="image/*" hidden onChange={onAvatarChange} />
                </label>
              )}
            </div>

            <div style={{ paddingBottom: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: '1.65rem', color: 'var(--brand-navy)' }}>{profileUser?.name}</h1>
                <VerifiedBadge badge={profileUser?.verified_badge} size={20} />
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '999px',
                    background: profileUser?.is_official ? '#e0f2fe' : 'var(--brand-lime-soft)',
                    color: profileUser?.is_official ? '#0369a1' : 'var(--brand-navy)',
                  }}
                >
                  {profileUser?.is_official ? 'Official ArenaSlot' : profileUser?.role?.replace('_', ' ')}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.35rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => onOpenConnections?.('followers')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'inherit',
                    font: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ color: 'var(--brand-navy)' }}>{profileUser?.followers_count ?? 0}</strong> Followers
                </button>
                <button
                  type="button"
                  onClick={() => onOpenConnections?.('following')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: 'inherit',
                    font: 'inherit',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ color: 'var(--brand-navy)' }}>{profileUser?.following_count ?? 0}</strong> Following
                </button>
                <span><strong style={{ color: 'var(--brand-navy)' }}>{postsCount}</strong> Posts</span>
                <span><strong style={{ color: 'var(--brand-navy)' }}>{reelsCount}</strong> Reels</span>
                <span><strong style={{ color: 'var(--brand-navy)' }}>{repostsCount}</strong> Reposts</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
            {isOwnProfile ? (
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={onOpenVerify}>
                  <ShieldCheck size={15} />
                  {profileUser?.verified_badge === 'blue' ? 'Blue Tick Status' : 'Get Blue Tick'}
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={onToggleEdit}>
                  <Edit3 size={14} /> {editOpen ? 'Close Edit' : 'Edit Profile'}
                </button>
              </>
            ) : (
              <>
                {profileUser?.is_mandatory_follow ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled
                    title="Official ArenaSlot account is followed by default and cannot be unfollowed."
                  >
                    <Lock size={14} /> Following Official
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`btn btn-sm ${profileUser?.is_followed ? 'btn-outline' : 'btn-primary'}`}
                    disabled={followPending}
                    onClick={onToggleFollow}
                  >
                    {profileUser?.is_followed ? <><Check size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
                  </button>
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={onStartMessage}>
                  <MessageSquare size={14} /> Message
                </button>
              </>
            )}
          </div>
        </div>

        <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          {profileUser?.bio || `${profileUser?.city || 'Pakistan'} · ${profileUser?.preferred_sport || 'Sports Enthusiast'}`}
        </p>
      </div>
    </div>
  );
}
