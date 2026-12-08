import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { groundsApi } from '../../../services/arenaApi';
import OwnerGroundsListSubPage from './subpages/OwnerGroundsListSubPage';
import { OwnerGroundFormSubPage, OwnerGroundPhotosSubPage } from './subpages/OwnerGroundModalsSubPage';

export default function OwnerGroundsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGround, setEditingGround] = useState(null);
  const [photoGround, setPhotoGround] = useState(null);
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

      <OwnerGroundsListSubPage
        grounds={grounds}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        onCreate={openCreate}
        onEdit={openEdit}
        onOpenPhotos={setPhotoGround}
      />

      <OwnerGroundFormSubPage
        isOpen={modalOpen}
        editingGround={editingGround}
        form={form}
        setForm={setForm}
        sports={sports}
        onClose={() => {
          setModalOpen(false);
          setEditingGround(null);
        }}
      />

      <OwnerGroundPhotosSubPage photoGround={photoGround} onClose={() => setPhotoGround(null)} />
    </div>
  );
}
