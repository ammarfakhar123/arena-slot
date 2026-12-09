import { Trash2 } from 'lucide-react';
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

export default function OwnerGroundFormModal({
  isOpen,
  editingGround,
  form,
  setForm,
  sports,
  onClose,
  onSave,
  pending,
}) {
  const toggleFacility = (fac) => {
    setForm((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(fac)
        ? prev.facilities.filter((f) => f !== fac)
        : [...prev.facilities, fac],
    }));
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingGround ? 'Edit Ground' : 'Register New Ground'} maxWidth={680}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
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
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? 'Saving...' : 'Save Ground'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
