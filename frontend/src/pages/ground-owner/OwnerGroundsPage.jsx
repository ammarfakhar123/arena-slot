import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { groundsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import OwnerGroundCard from './OwnerGroundCard';
import OwnerGroundFormModal from './OwnerGroundFormModal';
import OwnerGroundPhotosModal from './OwnerGroundPhotosModal';
import BlueTickModal from '../player/BlueTickModal';

export default function OwnerGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGround, setEditingGround] = useState(null);
  const [photoGround, setPhotoGround] = useState(null);
  const [blueTickGround, setBlueTickGround] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');

  const [form, setForm] = useState({
    name: '',
    city: 'Lahore',
    area: '',
    address: '',
    description: '',
    venue_type: 'outdoor',
    facilities: ['Floodlights', 'Parking'],
    sports_config: [{ sport_id: '', base_price: '4500', duration_minutes: 60 }],
  });

  const { data: sports = [] } = useQuery({ queryKey: ['sports'], queryFn: groundsApi.listSports });
  const { data: grounds = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['owner-grounds'],
    queryFn: groundsApi.listMyGrounds,
  });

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
      setModalOpen(false);
      setEditingGround(null);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not save ground.'), 'error'),
  });

  const submitMutation = useMutation({
    mutationFn: (id) => groundsApi.submitGround(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
      pushToast('Ground submitted for review.', 'success');
    },
  });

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
      setPhotoGround(null);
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

  const openCreate = () => {
    setEditingGround(null);
    setForm({
      name: '',
      city: 'Lahore',
      area: '',
      address: '',
      description: '',
      venue_type: 'outdoor',
      facilities: ['Floodlights', 'Parking'],
      sports_config: [{ sport_id: sports[0]?.id || '', base_price: '4500', duration_minutes: 60 }],
    });
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setEditingGround(g);
    setForm({
      name: g.name,
      city: g.city,
      area: g.area,
      address: g.address,
      description: g.description,
      venue_type: g.venue_type,
      facilities: g.facilities || [],
      sports_config:
        g.ground_sports?.length > 0
          ? g.ground_sports.map((gs) => ({
              sport_id: gs.sport,
              base_price: gs.base_price,
              duration_minutes: gs.duration_minutes,
            }))
          : [{ sport_id: sports[0]?.id || '', base_price: '4500', duration_minutes: 60 }],
    });
    setModalOpen(true);
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>My Sports Grounds</h1>
          <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Register facilities, upload photographs, configure sports, and track Admin approval status.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Register New Ground
        </button>
      </div>

      {isLoading ? (
        <LoadingSkeleton height={240} />
      ) : isError ? (
        <ErrorState onRetry={refetch} />
      ) : grounds.length === 0 ? (
        <EmptyState
          title="No grounds registered yet"
          description="Add your cricket, football, futsal, badminton, or padel facility to start onboarding."
          action={
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              Register Your First Ground
            </button>
          }
        />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {grounds.map((g) => (
            <OwnerGroundCard
              key={g.id}
              ground={g}
              onOpenPhotos={setPhotoGround}
              onOpenEdit={openEdit}
              onSubmitReview={(id) => submitMutation.mutate(id)}
              onOpenBlueTick={setBlueTickGround}
            />
          ))}
        </div>
      )}

      <OwnerGroundFormModal
        isOpen={modalOpen}
        editingGround={editingGround}
        form={form}
        setForm={setForm}
        sports={sports}
        onClose={() => setModalOpen(false)}
        onSave={() => saveMutation.mutate()}
        pending={saveMutation.isPending}
      />

      <OwnerGroundPhotosModal
        photoGround={photoGround}
        onClose={() => setPhotoGround(null)}
        imageUrl={imageUrl}
        onImageUrlChange={setImageUrl}
        onImageFileChange={setImageFile}
        onUpload={() => uploadMutation.mutate()}
        uploadPending={uploadMutation.isPending}
        onDeleteImage={(args) => deleteImageMutation.mutate(args)}
      />

      <BlueTickModal
        isOpen={Boolean(blueTickGround)}
        onClose={() => {
          setBlueTickGround(null);
          queryClient.invalidateQueries({ queryKey: ['owner-grounds'] });
        }}
        targetType="ground"
        targetObj={blueTickGround}
      />
    </div>
  );
}
