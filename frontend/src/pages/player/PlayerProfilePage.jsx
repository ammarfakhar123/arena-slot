import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Camera, Edit3, Film, Grid, MessageSquare, Repeat2, Save } from 'lucide-react';
import { dealsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import FeedPostCard from '../../components/deals/FeedPostCard';
import ChatInboxView from '../../components/chat/ChatInboxView';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';

export default function PlayerProfilePage() {
  const { user, updateProfile } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('posts'); // 'posts' | 'reels' | 'reposts' | 'messages'
  const [editOpen, setEditOpen] = useState(false);
  const [cropSrc, setCropSrc] = useState('');
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [savingAvatar, setSavingAvatar] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      phone: user?.phone || '',
      city: user?.city || 'Lahore',
      preferred_sport: user?.preferred_sport || '',
    },
  });

  const { data: allFeed = [] } = useQuery({
    queryKey: ['community-feed', 'profile'],
    queryFn: () => dealsApi.listFeed(),
  });

  const myAll = allFeed.filter((p) => p.author === user?.id);
  const myPosts = myAll.filter((p) => !p.reposted_from && p.post_format !== 'reel');
  const myReels = myAll.filter((p) => p.post_format === 'reel');
  const myReposts = myAll.filter((p) => Boolean(p.reposted_from));

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, optionIndex }) => dealsApi.voteFeedPoll(id, optionIndex),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['community-feed'] }),
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, text }) => dealsApi.commentFeedPost(id, text),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
    },
  });

  const reshareMutation = useMutation({
    mutationFn: (id) => dealsApi.shareFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post reshared!', 'success');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => dealsApi.deleteFeedPost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast('Post deleted.', 'success');
    },
  });

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(String(reader.result || ''));
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveCroppedAvatar = async () => {
    if (!cropSrc) return;
    setSavingAvatar(true);
    try {
      const img = new Image();
      img.src = cropSrc;
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
      });
      const size = 400;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const baseScale = Math.max(size / img.width, size / img.height) * zoom;
      const drawW = img.width * baseScale;
      const drawH = img.height * baseScale;
      const dx = (size - drawW) / 2 + (offsetX / 100) * (size * 0.5);
      const dy = (size - drawH) / 2 + (offsetY / 100) * (size * 0.5);
      ctx.fillStyle = '#010120';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, dx, dy, drawW, drawH);

      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png', 0.92));
      const fd = new FormData();
      fd.append('avatar', blob, 'avatar.png');
      await updateProfile(fd);
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      setCropSrc('');
      pushToast('Profile picture updated!', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Could not upload profile picture.'), 'error');
    } finally {
      setSavingAvatar(false);
    }
  };

  const onSubmit = async (values) => {
    try {
      await updateProfile(values);
      setEditOpen(false);
      pushToast('Profile updated successfully.', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    }
  };

  const displayedList = tab === 'posts' ? myPosts : tab === 'reels' ? myReels : myReposts;

  return (
    <div className="container" style={{ paddingBlock: '2rem 4rem', maxWidth: 960, display: 'grid', gap: '1.5rem' }}>
      {/* Instagram-style Profile Header */}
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
            <input type="file" accept="image/*" hidden onChange={handleAvatarChange} />
          </label>
        </div>

      <Modal isOpen={Boolean(cropSrc)} onClose={() => setCropSrc('')} title="Adjust & Set Profile Picture">
        <div style={{ display: 'grid', gap: '1rem', justifyItems: 'center' }}>
          <div
            style={{
              width: 220,
              height: 220,
              borderRadius: '50%',
              overflow: 'hidden',
              border: '3px solid var(--brand-lime)',
              background: '#010120',
              position: 'relative',
            }}
          >
            {cropSrc && (
              <img
                src={cropSrc}
                alt="Crop preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${zoom}) translate(${offsetX * 0.45}%, ${offsetY * 0.45}%)`,
                  transformOrigin: 'center center',
                }}
              />
            )}
          </div>

          <div style={{ width: '100%', display: 'grid', gap: '0.6rem' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'grid', gap: 4 }}>
              Zoom ({zoom.toFixed(1)}x)
              <input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            </label>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'grid', gap: 4 }}>
              Horizontal Position
              <input type="range" min="-50" max="50" step="1" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
            </label>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'grid', gap: 4 }}>
              Vertical Position
              <input type="range" min="-50" max="50" step="1" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
            </label>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', width: '100%', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={() => setCropSrc('')}>Cancel</button>
            <button type="button" className="btn btn-primary" disabled={savingAvatar} onClick={handleSaveCroppedAvatar}>
              {savingAvatar ? 'Setting...' : 'Set Profile Picture'}
            </button>
          </div>
        </div>
      </Modal>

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
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditOpen((v) => !v)}>
              <Edit3 size={14} /> {editOpen ? 'Close Edit' : 'Edit Profile'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.9rem' }}>
            <span><strong>{myPosts.length}</strong> Posts</span>
            <span><strong>{myReels.length}</strong> Reels</span>
            <span><strong>{myReposts.length}</strong> Reposts</span>
          </div>

          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {user?.bio || `${user?.city || 'Pakistan'} · ${user?.preferred_sport || 'Sports Enthusiast'}`}
          </p>
        </div>
      </div>

      {/* Edit Profile Form */}
      {editOpen && (
        <div className="surface-card" style={{ padding: '1.5rem' }}>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '0.9rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" {...register('name', { required: true })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="tel" className="form-control" {...register('phone')} />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input type="text" className="form-control" {...register('city')} />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Sport</label>
                <input type="text" className="form-control" {...register('preferred_sport')} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <input type="text" className="form-control" placeholder="Write a short bio..." {...register('bio')} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={isSubmitting}>
              <Save size={15} /> {isSubmitting ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {/* Instagram-style Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--border-neutral)', paddingBottom: '0.75rem' }}>
        {[
          { key: 'posts', label: `Posts (${myPosts.length})`, icon: Grid },
          { key: 'reels', label: `Reels (${myReels.length})`, icon: Film },
          { key: 'reposts', label: `Reposts (${myReposts.length})`, icon: Repeat2 },
          { key: 'messages', label: 'Messages & Groups', icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              className={`btn btn-sm ${tab === t.key ? 'btn-navy' : 'btn-outline'}`}
              onClick={() => setTab(t.key)}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'messages' ? (
        <ChatInboxView />
      ) : displayedList.length === 0 ? (
        <EmptyState
          title={`No ${tab} yet`}
          description="Share posts, reels, or reshare highlights from your Feed Home."
        />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {displayedList.map((item) => (
            <FeedPostCard
              key={item.id}
              item={item}
              currentUserId={user?.id}
              onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
              onVote={(id, optionIndex) => voteMutation.mutate({ id, optionIndex })}
              onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
              onReshare={(id) => reshareMutation.mutate(id)}
              onCopyShare={(post) => {
                navigator.clipboard?.writeText(`${window.location.origin}/deals`);
                pushToast(`Copied link to ${post.author_name}'s post!`, 'success');
              }}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
