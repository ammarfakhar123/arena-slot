import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { groundsApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import OwnerGroundFormModal from '../../../../components/owner/grounds/OwnerGroundFormModal';
import OwnerGroundPhotosModal from '../../../../components/owner/grounds/OwnerGroundPhotosModal';

export function OwnerGroundFormSubPage({
  isOpen,
  editingGround,
  form,
  setForm,
  sports,
  onClose,
}) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: () => {
      const cleanedSports = form.sports_config
        .filter((s) => s.sport_id && s.base_price)
        .map((s) => ({
          sport_id: Number(s.sport_id),
          base_price: s.base_price,
          duration_minutes: Number(s.duration_minutes || 60),
        }));
      const payload = {
        name: form.name,
        city: form.city,
        area: form.area,
        address: form.address,
        description: form.description,
        venue_type: form.venue_type,
        facilities: form.facilities,
        sports_config: cleanedSports,
      };
      return editingGround
        ? groundsApi.updateGround(editingGround.id, payload)
        : groundsApi.createGround(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      pushToast(
        editingGround
          ? 'Ground updated successfully.'
          : 'Ground registered and submitted for Admin approval.',
        'success'
      );
      onClose();
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not save ground.'), 'error'),
  });

  return (
    <OwnerGroundFormModal
      isOpen={isOpen}
      editingGround={editingGround}
      form={form}
      setForm={setForm}
      sports={sports}
      onClose={onClose}
      onSave={() => saveMutation.mutate()}
      pending={saveMutation.isPending}
    />
  );
}

export function OwnerGroundPhotosSubPage({ photoGround, onClose }) {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');

  const uploadMutation = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      if (imageFile) fd.append('image', imageFile);
      if (imageUrl) fd.append('image_url', imageUrl);
      return groundsApi.uploadGroundImage(photoGround.id, fd);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      pushToast('Ground photograph added.', 'success');
      setImageFile(null);
      setImageUrl('');
      onClose();
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Photo upload failed.'), 'error'),
  });

  const deleteImageMutation = useMutation({
    mutationFn: ({ groundId, imageId }) => groundsApi.deleteGroundImage(groundId, imageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      pushToast('Image removed.', 'success');
    },
  });

  return (
    <OwnerGroundPhotosModal
      photoGround={photoGround}
      onClose={onClose}
      imageUrl={imageUrl}
      onImageUrlChange={setImageUrl}
      onImageFileChange={setImageFile}
      onUpload={() => uploadMutation.mutate()}
      uploadPending={uploadMutation.isPending}
      onDeleteImage={(args) => deleteImageMutation.mutate(args)}
    />
  );
}
