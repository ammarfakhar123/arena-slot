import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { dealsApi } from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cropImageToBlob, extractErrorMessage } from '../../utils/format';

import ProfileBannerSection from './ProfileBannerSection';
import EditProfileFormSection from './EditProfileFormSection';
import ProfileTabsSection from './ProfileTabsSection';
import AvatarCropModal from './AvatarCropModal';

export default function PlayerProfilePage() {
  const { user, updateProfile } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('posts');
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
      const blob = await cropImageToBlob(cropSrc, { width: 400, height: 400, zoom, offsetX, offsetY });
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
      <ProfileBannerSection
        user={user}
        postsCount={myPosts.length}
        reelsCount={myReels.length}
        repostsCount={myReposts.length}
        editOpen={editOpen}
        onToggleEdit={() => setEditOpen((v) => !v)}
        onAvatarChange={handleAvatarChange}
      />

      {editOpen && (
        <EditProfileFormSection
          register={register}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit(onSubmit)}
        />
      )}

      <ProfileTabsSection
        tab={tab}
        onTabChange={setTab}
        counts={{ posts: myPosts.length, reels: myReels.length, reposts: myReposts.length }}
        displayedList={displayedList}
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
    </div>
  );
}
