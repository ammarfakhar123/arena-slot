import { useState } from 'react';
import ProfileBannerSubPage from './subpages/ProfileBannerSubPage';
import ProfileEditSubPage from './subpages/ProfileEditSubPage';
import ProfileTabsSubPage from './subpages/ProfileTabsSubPage';
import ProfileAvatarSubPage from './subpages/ProfileAvatarSubPage';

export default function PlayerProfilePage() {
  const [editOpen, setEditOpen] = useState(false);
  const [cropSrc, setCropSrc] = useState('');

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropSrc(String(reader.result || ''));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="container" style={{ paddingBlock: '2rem 4rem', maxWidth: 960, display: 'grid', gap: '1.5rem' }}>
      <ProfileBannerSubPage
        editOpen={editOpen}
        onToggleEdit={() => setEditOpen((v) => !v)}
        onAvatarChange={handleAvatarChange}
      />
      <ProfileEditSubPage isOpen={editOpen} onClose={() => setEditOpen(false)} />
      <ProfileTabsSubPage />
      <ProfileAvatarSubPage cropSrc={cropSrc} onClose={() => setCropSrc('')} />
    </div>
  );
}
