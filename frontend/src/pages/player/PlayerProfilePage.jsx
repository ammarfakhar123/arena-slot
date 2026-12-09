import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { MapPin, ShieldCheck, Trophy } from 'lucide-react';
import { authApi, chatApi, dealsApi, followsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cropImageToBlob, extractErrorMessage, formatDateShort } from '../../utils/format';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';
import VerifiedBadge from '../../components/ui/VerifiedBadge';
import SuspensionAppealBanner from '../../components/ui/SuspensionAppealBanner';

import ProfileBannerSection from './ProfileBannerSection';
import EditProfileFormSection from './EditProfileFormSection';
import ProfileTabsSection from './ProfileTabsSection';
import AvatarCropModal from './AvatarCropModal';
import BlueTickModal from './BlueTickModal';
import ProfileConnectionsModal from './ProfileConnectionsModal';

export default function PlayerProfilePage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, isAuthenticated, updateProfile } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const targetUserId = userId ? Number(userId) : currentUser?.id;
  const isOwnProfile = Boolean(currentUser?.id && (!userId || Number(userId) === currentUser.id));

  const [tab, setTab] = useState('posts');
  const [editOpen, setEditOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [connectionsTab, setConnectionsTab] = useState(null);
  const [cropSrc, setCropSrc] = useState('');
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [savingAvatar, setSavingAvatar] = useState(false);

  const {
    data: publicProfile,
    isLoading: loadingProfile,
    isError: profileError,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: ['public-profile', targetUserId],
    queryFn: () => authApi.getPublicProfile(targetUserId),
    enabled: Boolean(targetUserId),
  });

  const profileUser = isOwnProfile ? { ...(publicProfile || {}), ...currentUser } : publicProfile;

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    values: {
      name: currentUser?.name || '',
      bio: currentUser?.bio || '',
      phone: currentUser?.phone || '',
      city: currentUser?.city || 'Lahore',
      preferred_sport: currentUser?.preferred_sport || '',
    },
  });

  const { data: allFeed = [] } = useQuery({
    queryKey: ['community-feed', 'profile', targetUserId],
    queryFn: () => dealsApi.listFeed(),
    enabled: isAuthenticated,
  });

  const profilePostsSource =
    allFeed.length > 0
      ? allFeed.filter((p) => p.author === targetUserId)
      : publicProfile?.posts || [];

  const myPosts = profilePostsSource.filter((p) => !p.reposted_from && p.post_format !== 'reel');
  const myReels = profilePostsSource.filter((p) => p.post_format === 'reel');
  const myReposts = profilePostsSource.filter((p) => Boolean(p.reposted_from));

  const followUserMutation = useMutation({
    mutationFn: () => followsApi.toggleUserFollow(targetUserId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      pushToast(res.followed ? `Following ${profileUser?.name}.` : `Unfollowed ${profileUser?.name}.`, 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not update follow status.'), 'error'),
  });

  const followPostAuthorMutation = useMutation({
    mutationFn: (authorId) => followsApi.toggleUserFollow(authorId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      pushToast(res.followed ? 'Followed user!' : 'Unfollowed user.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not update follow status.'), 'error'),
  });

  const reactMutation = useMutation({
    mutationFn: ({ id, reactionType }) => dealsApi.reactFeedPost(id, reactionType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not react to post.'), 'error'),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, optionIndex }) => dealsApi.voteFeedPoll(id, optionIndex),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: ({ id, text }) => dealsApi.commentFeedPost(id, text),
    onSuccess: (_, variables) => {
      variables?.onDone?.();
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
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
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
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

  const handleCoverChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('cover_photo', file);
      await updateProfile(fd);
      queryClient.invalidateQueries({ queryKey: ['public-profile'] });
      queryClient.invalidateQueries({ queryKey: ['official-profile'] });
      pushToast('Cover photo updated!', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Could not upload cover photo.'), 'error');
    }
  };

  const handleSaveCroppedAvatar = async () => {
    if (!cropSrc) return;
    setSavingAvatar(true);
    try {
      const blob = await cropImageToBlob(cropSrc, { width: 400, height: 400, zoom, offsetX, offsetY });
      const fd = new FormData();
      fd.append('avatar', blob, 'avatar.png');
      await updateProfile(fd);
      queryClient.invalidateQueries({ queryKey: ['community-feed'] });
      queryClient.invalidateQueries({ queryKey: ['community-stories'] });
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
      setCropSrc('');
      pushToast('Profile picture updated!', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Could not upload profile picture.'), 'error');
    } finally {
      setSavingAvatar(false);
    }
  };

  const handleStartMessage = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/u/${targetUserId}` } });
      return;
    }
    try {
      const thread = await chatApi.startThread({ recipient_id: targetUserId });
      navigate('/messages', { state: { threadId: thread.id } });
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Could not start message.'), 'error');
    }
  };

  const onSubmit = async (values) => {
    try {
      await updateProfile(values);
      queryClient.invalidateQueries({ queryKey: ['public-profile', targetUserId] });
      setEditOpen(false);
      pushToast('Profile updated successfully.', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    }
  };

  if (loadingProfile && !profileUser?.name) {
    return (
      <div className="container" style={{ paddingBlock: '2rem', maxWidth: 1020 }}>
        <LoadingSkeleton height={320} />
      </div>
    );
  }

  if (profileError && !profileUser?.name) {
    return (
      <div className="container" style={{ paddingBlock: '3rem', maxWidth: 1020 }}>
        <ErrorState onRetry={refetchProfile} />
      </div>
    );
  }

  const displayedList = tab === 'posts' ? myPosts : tab === 'reels' ? myReels : myReposts;
  const ownedGrounds = publicProfile?.owned_grounds || [];

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: 'calc(100vh - 72px)', paddingBlock: '1.5rem 4rem' }}>
      <div className="container" style={{ maxWidth: 1020, display: 'grid', gap: '1.25rem' }}>
        {isOwnProfile && <SuspensionAppealBanner profileUser={profileUser} />}

        <ProfileBannerSection
          profileUser={profileUser}
          isOwnProfile={isOwnProfile}
          postsCount={myPosts.length}
          reelsCount={myReels.length}
          repostsCount={myReposts.length}
          editOpen={editOpen}
          onToggleEdit={() => setEditOpen((v) => !v)}
          onOpenVerify={() => setVerifyOpen(true)}
          onAvatarChange={handleAvatarChange}
          onCoverChange={handleCoverChange}
          onToggleFollow={() => followUserMutation.mutate()}
          followPending={followUserMutation.isPending}
          onStartMessage={handleStartMessage}
          onOpenConnections={(selectedTab) => setConnectionsTab(selectedTab)}
        />

        {isOwnProfile && editOpen && (
          <EditProfileFormSection
            register={register}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit(onSubmit)}
          />
        )}

        {/* Facebook-style 2-Column Body: Left Intro/Grounds + Right Timeline Posts */}
        <div className="as-fb-profile-grid">
          <aside style={{ display: 'grid', gap: '1rem', alignContent: 'start' }}>
            <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.65rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--brand-navy)' }}>Intro</h2>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {profileUser?.bio || 'Active member of the ArenaSlot sports community.'}
              </p>
              <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <MapPin size={15} color="var(--brand-lime-active)" /> Lives in <strong>{profileUser?.city || 'Pakistan'}</strong>
                </span>
                {profileUser?.preferred_sport && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                    <Trophy size={15} color="var(--brand-lime-active)" /> Plays <strong>{profileUser.preferred_sport}</strong>
                  </span>
                )}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <ShieldCheck size={15} color="#1d9bf0" />
                  <span>
                    {profileUser?.verified_badge === 'blue'
                      ? profileUser?.verification_tier === 'blue_permanent' || profileUser?.is_official
                        ? 'Permanent Blue Verified'
                        : `Blue Verified (until ${formatDateShort(profileUser?.blue_tick_expires_at)})`
                      : profileUser?.verified_badge === 'grey'
                        ? 'Grey Verified Account'
                        : 'Standard Account'}
                  </span>
                </span>
              </div>
            </div>

            {ownedGrounds.length > 0 && (
              <div className="surface-card" style={{ padding: '1.15rem', display: 'grid', gap: '0.65rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--brand-navy)' }}>Managed Arenas</h2>
                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  {ownedGrounds.map((g) => (
                    <Link
                      key={g.id}
                      to={`/grounds/${g.id}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        padding: '0.55rem 0.7rem',
                        borderRadius: '8px',
                        background: 'var(--bg-secondary)',
                        textDecoration: 'none',
                        color: 'var(--brand-navy)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.84rem' }}>
                          {g.name}
                          <VerifiedBadge badge={g.verified_badge} size={13} />
                        </strong>
                        <span style={{ display: 'block', fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                          {g.area}, {g.city}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <main style={{ minWidth: 0 }}>
            <ProfileTabsSection
              tab={tab}
              onTabChange={setTab}
              counts={{ posts: myPosts.length, reels: myReels.length, reposts: myReposts.length }}
              displayedList={displayedList}
              currentUserId={currentUser?.id}
              onReact={(id, reactionType) => reactMutation.mutate({ id, reactionType })}
              onVote={(id, optionIndex) => voteMutation.mutate({ id, optionIndex })}
              onComment={(id, text, onDone) => commentMutation.mutate({ id, text, onDone })}
              onReshare={(id) => reshareMutation.mutate(id)}
              onCopyShare={(post) => {
                navigator.clipboard?.writeText(`${window.location.origin}/u/${post.author}`);
                pushToast(`Copied link to ${post.author_name}'s post!`, 'success');
              }}
              onDelete={(id) => deleteMutation.mutate(id)}
              onFollowAuthor={(authorId) => followPostAuthorMutation.mutate(authorId)}
            />
          </main>
        </div>

        <AvatarCropModal
          cropSrc={cropSrc}
          zoom={zoom}
          offsetX={offsetX}
          offsetY={offsetY}
          savingAvatar={savingAvatar}
          onZoomChange={setZoom}
          onOffsetXChange={setOffsetX}
          onOffsetYChange={setOffsetY}
          onClose={() => setCropSrc('')}
          onSave={handleSaveCroppedAvatar}
        />

        <BlueTickModal
          isOpen={verifyOpen}
          onClose={() => setVerifyOpen(false)}
          targetType="user"
          targetObj={profileUser}
        />

        <ProfileConnectionsModal
          isOpen={Boolean(connectionsTab)}
          initialTab={connectionsTab || 'following'}
          onTabChange={setConnectionsTab}
          onClose={() => setConnectionsTab(null)}
          userId={targetUserId}
          profileName={profileUser?.name}
        />
      </div>

      <style>{`
        .as-fb-profile-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.25rem;
          align-items: start;
        }
        @media (min-width: 860px) {
          .as-fb-profile-grid {
            grid-template-columns: 320px minmax(0, 1fr);
          }
        }
      `}</style>
    </div>
  );
}
