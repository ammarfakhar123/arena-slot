import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Plus, Send, Trash2, Upload } from 'lucide-react';
import { groundsApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatPKR } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import Modal from '../../components/ui/Modal';

const FACILITY_PRESETS = [
  'Floodlights',
  'Parking',
  'Changing Rooms',
  'Washrooms',
  'Drinking Water',
  'Cafeteria',
  'Equipment Rental',
  'Seating',
  'Air Conditioned',
];

export default function OwnerGroundsPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGround, setEditingGround] = useState(null);
  const [photoGround, setPhotoGround] = useState(null);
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

  const toggleFacility = (fac) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(fac)
        ? prev.facilities.filter((f) => f !== fac)
        : [...prev.facilities, fac],
    }));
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
          {grounds.map((g) => {
            const thumb = g.images?.[0]?.resolved_url || g.images?.[0]?.image_url;
            return (
              <div
                key={g.id}
                className="surface-card"
                style={{
                  padding: '1.15rem',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, auto))',
                  gap: '1.25rem',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    maxWidth: 190,
                    aspectRatio: '16 / 10',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    background: 'var(--brand-navy)',
                    position: 'relative',
                    flexShrink: 0,
                  }}
                >
                  {thumb ? (
                    <img src={thumb} alt={g.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ height: '100%', display: 'grid', placeItems: 'center', color: 'var(--brand-lime)', fontSize: '0.78rem', fontWeight: 700 }}>
                      No Photo
                    </div>
                  )}
                  <span
                    style={{
                      position: 'absolute',
                      top: 6,
                      left: 6,
                      background: 'rgba(1, 1, 32, 0.85)',
                      color: '#fff',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.16rem 0.45rem',
                      borderRadius: '5px',
                      textTransform: 'capitalize',
                    }}
                  >
                    {g.venue_type}
                  </span>
                </div>

                <div style={{ display: 'grid', gap: '0.7rem', flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{g.name}</h2>
                        <StatusBadge status={g.approval_status} />
                      </div>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {g.address} ({g.area}, {g.city})
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setPhotoGround(g)}>
                        <Upload size={14} /> Photos ({g.images?.length || 0})
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(g)}>
                        <Edit3 size={14} /> Edit
                      </button>
                      {g.approval_status !== 'approved' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => submitMutation.mutate(g.id)}
                        >
                          <Send size={14} /> Submit for Review
                        </button>
                      )}
                    </div>
                  </div>

                  {g.approval_status !== 'approved' && (
                    <div style={{ padding: '0.55rem 0.85rem', borderRadius: '8px', background: 'var(--warning-bg)', border: '1px solid var(--warning-border)', color: 'var(--warning-text)', fontSize: '0.82rem' }}>
                      This ground is <strong>{g.approval_status.replace('_', ' ')}</strong> and is not publicly bookable until approved by an ArenaSlot Admin.
                      {g.rejection_reason ? ` Reason: ${g.rejection_reason}` : ''}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {(g.ground_sports || []).map((gs) => (
                      <span key={gs.id} style={{ fontSize: '0.8rem', padding: '0.28rem 0.65rem', borderRadius: '6px', background: 'var(--bg-secondary)', border: '1px solid var(--border-neutral)' }}>
                        <strong>{gs.sport_name}</strong>: Base {formatPKR(gs.base_price)} · Live {formatPKR(gs.effective_price)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ground Registration / Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingGround ? 'Edit Ground' : 'Register New Ground'} maxWidth={680}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          style={{ display: 'grid', gap: '1rem' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">Ground Name</label>
              <input type="text" required className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Venue Type</label>
              <select className="form-control" value={form.venue_type} onChange={(e) => setForm({ ...form, venue_type: e.target.value })}>
                <option value="outdoor">Outdoor</option>
                <option value="indoor">Indoor</option>
                <option value="hybrid">Indoor &amp; Outdoor</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input type="text" required className="form-control" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Area / Sector</label>
              <input type="text" required className="form-control" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Street Address</label>
            <input type="text" required className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea rows={3} required className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>

          <div>
            <span className="form-label" style={{ display: 'block', marginBottom: '0.4rem' }}>Facilities</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {FACILITY_PRESETS.map((fac) => {
                const selected = form.facilities.includes(fac);
                return (
                  <button
                    key={fac}
                    type="button"
                    className={`btn btn-sm ${selected ? 'btn-navy' : 'btn-outline'}`}
                    onClick={() => toggleFacility(fac)}
                  >
                    {fac}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="form-label">Supported Sports &amp; Base Hourly Price (PKR)</span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    sports_config: [...p.sports_config, { sport_id: sports[0]?.id || '', base_price: '4000', duration_minutes: 60 }],
                  }))
                }
              >
                + Add Sport
              </button>
            </div>
            {form.sports_config.map((sc, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.5rem', alignItems: 'center' }}>
                <select
                  className="form-control"
                  value={sc.sport_id}
                  onChange={(e) => {
                    const next = [...form.sports_config];
                    next[idx].sport_id = e.target.value;
                    setForm({ ...form, sports_config: next });
                  }}
                >
                  <option value="">Select Sport</option>
                  {sports.map((sp) => (
                    <option key={sp.id} value={sp.id}>{sp.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="100"
                  placeholder="Base PKR / hr"
                  className="form-control"
                  value={sc.base_price}
                  onChange={(e) => {
                    const next = [...form.sports_config];
                    next[idx].base_price = e.target.value;
                    setForm({ ...form, sports_config: next });
                  }}
                />
                {form.sports_config.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() =>
                      setForm({
                        ...form,
                        sports_config: form.sports_config.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : 'Save Ground'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Photos Modal */}
      <Modal isOpen={Boolean(photoGround)} onClose={() => setPhotoGround(null)} title={`Manage Photos — ${photoGround?.name || ''}`}>
        {photoGround && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.6rem' }}>
              {(photoGround.images || []).map((img) => (
                <div key={img.id} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-neutral)' }}>
                  <img src={img.resolved_url || img.image_url} alt={img.caption || photoGround.name} style={{ width: '100%', height: 85, objectFit: 'cover' }} />
                  <button
                    type="button"
                    aria-label="Delete photo"
                    onClick={() => deleteImageMutation.mutate({ groundId: photoGround.id, imageId: img.id })}
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      background: 'rgba(180,35,24,0.9)',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 4,
                      padding: '2px 5px',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                uploadMutation.mutate();
              }}
              style={{ display: 'grid', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-neutral)' }}
            >
              <div className="form-group">
                <label className="form-label">Upload Image File (JPG / PNG / WebP)</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
              </div>
              <div className="form-group">
                <label className="form-label">Or Add Image URL</label>
                <input type="url" className="form-control" placeholder="https://..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={uploadMutation.isPending}>
                <Upload size={15} /> {uploadMutation.isPending ? 'Uploading...' : 'Add Photograph'}
              </button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
