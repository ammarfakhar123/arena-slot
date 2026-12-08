import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import AvatarCropModal from '../../../../components/profile/AvatarCropModal';

export default function ProfileAvatarSubPage({ cropSrc, onClose }) {
  const { updateProfile } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [savingAvatar, setSavingAvatar] = useState(false);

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
      onClose();
      pushToast('Profile picture updated!', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Could not upload profile picture.'), 'error');
    } finally {
      setSavingAvatar(false);
    }
  };

  return (
    <AvatarCropModal
      cropSrc={cropSrc}
      zoom={zoom}
      offsetX={offsetX}
      offsetY={offsetY}
      savingAvatar={savingAvatar}
      onZoomChange={setZoom}
      onOffsetXChange={setOffsetX}
      onOffsetYChange={setOffsetY}
      onClose={onClose}
      onSave={handleSaveCroppedAvatar}
    />
  );
}
