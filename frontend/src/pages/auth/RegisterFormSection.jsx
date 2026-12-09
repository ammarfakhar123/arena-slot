import { UserPlus } from 'lucide-react';
import RegisterRoleSelector from './RegisterRoleSelector.jsx';

export default function RegisterFormSection({
  register,
  errors,
  isSubmitting,
  serverError,
  selectedRole,
  onSelectRole,
  onSubmit,
}) {
  return (
    <>
      <div style={{ marginBottom: '1.35rem' }}>
        <span className="section-eyebrow">Join ArenaSlot</span>
        <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>Create your account</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: 0 }}>
          Choose your account type to get started on ArenaSlot.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          style={{
            padding: '0.75rem 0.9rem',
            borderRadius: '8px',
            background: 'var(--error-bg)',
            border: '1px solid var(--error-border)',
            color: 'var(--error-text)',
            fontSize: '0.88rem',
            marginBottom: '1rem',
          }}
        >
          {serverError}
        </div>
      )}

      <form onSubmit={onSubmit} style={{ display: 'grid', gap: '1rem' }} noValidate>
        <RegisterRoleSelector selectedRole={selectedRole} onSelectRole={onSelectRole} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
          <div className="form-group">
            <label htmlFor="reg-name" className="form-label">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className={`form-control ${errors.name ? 'has-error' : ''}`}
              placeholder="e.g. Ali Hassan"
              {...register('name', { required: 'Full name is required' })}
            />
            {errors.name && <span className="form-error">{errors.name.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="reg-phone" className="form-label">Phone Number</label>
            <input
              id="reg-phone"
              type="tel"
              className="form-control"
              placeholder="03XX-XXXXXXX"
              {...register('phone')}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="reg-email" className="form-label">Email Address</label>
          <input
            id="reg-email"
            type="email"
            className={`form-control ${errors.email ? 'has-error' : ''}`}
            placeholder="you@example.pk"
            {...register('email', { required: 'Email address is required' })}
          />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
          <div className="form-group">
            <label htmlFor="reg-city" className="form-label">City</label>
            <select id="reg-city" className="form-control" {...register('city')}>
              <option value="Lahore">Lahore</option>
              <option value="Islamabad">Islamabad</option>
              <option value="Karachi">Karachi</option>
              <option value="Rawalpindi">Rawalpindi</option>
              <option value="Wah Cantt">Wah Cantt</option>
              <option value="Faisalabad">Faisalabad</option>
            </select>
          </div>

          {selectedRole === 'player' && (
            <div className="form-group">
              <label htmlFor="reg-sport" className="form-label">Preferred Sport</label>
              <select id="reg-sport" className="form-control" {...register('preferred_sport')}>
                <option value="">Any Sport</option>
                <option value="Cricket">Cricket</option>
                <option value="Football">Football</option>
                <option value="Futsal">Futsal</option>
                <option value="Badminton">Badminton</option>
                <option value="Padel">Padel</option>
              </select>
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="reg-password" className="form-label">Password (min 8 characters)</label>
          <input
            id="reg-password"
            type="password"
            className={`form-control ${errors.password ? 'has-error' : ''}`}
            placeholder="Create a strong password"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
          <UserPlus size={18} />
          {isSubmitting ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
    </>
  );
}
