import { Camera, Edit3 } from 'lucide-react';

export default function ProfileBannerSection({
  user,
  postsCount,
  reelsCount,
  repostsCount,
  editOpen,
  onToggleEdit,
  onAvatarChange,
}) {
  return (
    <div className="surface-card" style={{ padding: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '1.75rem', alignItems: 'center' }}>
      <div style={{ position: 'relative', width: 104, height: 104, flexShrink: 0 }}>
        {user?.avatar_url ? (
          <img
            src={user.avatar_url}
            alt={user.name}
            style={{ width: 104, height: 104, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--brand-lime)' }}
          />
        ) : (
          <div
            style={{
              width: 104,
              height: 104,
              borderRadius: '50%',
              background: 'var(--brand-navy)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              fontSize: '2.2rem',
              fontWeight: 800,
              border: '3px solid var(--brand-lime)',
            }}
          >
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
        )}
        <label
          title="Change Profile Picture"
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: 'var(--brand-lime)',
            color: '#ffffff',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            border: '2px solid #ffffff',
          }}
        >
          <Camera size={15} />
          <input type="file" accept="image/*" hidden onChange={onAvatarChange} />
        </label>
      </div>

      <div style={{ flex: 1, minWidth: 240, display: 'grid', gap: '0.55rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--brand-navy)' }}>{user?.name}</h1>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              padding: '0.2rem 0.55rem',
              borderRadius: '999px',
              background: 'var(--brand-lime-soft)',
              color: 'var(--brand-navy)',
            }}
          >
            {user?.role?.replace('_', ' ')}
          </span>
          <button type="button" className="btn btn-outline btn-sm" onClick={onToggleEdit}>
            <Edit3 size={14} /> {editOpen ? 'Close Edit' : 'Edit Profile'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem' }}>
          <span><strong>{postsCount}</strong> Posts</span>
          <span><strong>{reelsCount}</strong> Reels</span>
          <span><strong>{repostsCount}</strong> Reposts</span>
        </div>

        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {user?.bio || `${user?.city || 'Pakistan'} · ${user?.preferred_sport || 'Sports Enthusiast'}`}
        </p>
      </div>
    </div>
  );
}
