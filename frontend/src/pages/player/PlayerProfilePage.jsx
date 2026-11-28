import { useForm } from 'react-hook-form';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';

export default function PlayerProfilePage() {
  const { user, updateProfile, logout } = useAuth();
  const { pushToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      city: user?.city || 'Lahore',
      preferred_sport: user?.preferred_sport || '',
    },
  });

  const onSubmit = async (values) => {
    try {
      await updateProfile(values);
      pushToast('Profile updated successfully.', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    }
  };

  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem', maxWidth: 640 }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="section-eyebrow">Player Account</span>
        <h1 className="section-title">Profile Settings</h1>
      </div>

      <div className="surface-card" style={{ padding: '1.75rem' }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Email Address (Read-only)</label>
            <input type="email" className="form-control" value={user?.email || ''} disabled />
          </div>

          <div className="form-group">
            <label htmlFor="prof-name" className="form-label">Full Name</label>
            <input id="prof-name" type="text" className="form-control" {...register('name', { required: true })} />
          </div>

          <div className="form-group">
            <label htmlFor="prof-phone" className="form-label">Phone Number</label>
            <input id="prof-phone" type="tel" className="form-control" {...register('phone')} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
            <div className="form-group">
              <label htmlFor="prof-city" className="form-label">Preferred City</label>
              <select id="prof-city" className="form-control" {...register('city')}>
                <option value="Lahore">Lahore</option>
                <option value="Islamabad">Islamabad</option>
                <option value="Karachi">Karachi</option>
                <option value="Rawalpindi">Rawalpindi</option>
                <option value="Wah Cantt">Wah Cantt</option>
                <option value="Faisalabad">Faisalabad</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="prof-sport" className="form-label">Preferred Sport</label>
              <select id="prof-sport" className="form-control" {...register('preferred_sport')}>
                <option value="">Any Sport</option>
                <option value="Cricket">Cricket</option>
                <option value="Football">Football</option>
                <option value="Futsal">Futsal</option>
                <option value="Badminton">Badminton</option>
                <option value="Padel">Padel</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              <Save size={16} />
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={logout}>
              Log Out
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
