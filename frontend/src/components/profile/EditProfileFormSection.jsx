import { Save } from 'lucide-react';

export default function EditProfileFormSection({ register, isSubmitting, onSubmit }) {
  return (
    <div className="surface-card" style={{ padding: '1.5rem' }}>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: '0.9rem' }}>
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
  );
}
