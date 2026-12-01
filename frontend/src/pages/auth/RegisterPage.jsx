import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, getDashboardRouteForRole } from '../../utils/format';

const ROLE_OPTIONS = [
  { value: 'player', label: 'Player', desc: 'Search grounds, book slots & review venues' },
  { value: 'ground_owner', label: 'Ground Owner', desc: 'List facilities, manage slots, hosts & earnings' },
];

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role');
  const defaultRole = ['player', 'ground_owner'].includes(initialRole) ? initialRole : 'player';

  const { register: registerUser } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      city: 'Lahore',
      preferred_sport: '',
      role: defaultRole,
      password: '',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await registerUser(values);
      pushToast('Account created successfully!', 'success');
      navigate(
        user.role === 'ground_owner' ? '/owner/onboarding' : getDashboardRouteForRole(user.role),
        { replace: true }
      );
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Registration failed. Please verify your details.'));
    }
  };

  return (
    <div className="container" style={{ paddingBlock: '3rem', display: 'grid', placeItems: 'center' }}>
      <div className="surface-card" style={{ width: '100%', maxWidth: 540, padding: '2rem' }}>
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

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: '1rem' }} noValidate>
          <div className="form-group">
            <span className="form-label">Account Role</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.55rem' }}>
              {ROLE_OPTIONS.map((opt) => {
                const active = selectedRole === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setValue('role', opt.value)}
                    style={{
                      padding: '0.7rem',
                      borderRadius: '8px',
                      border: active ? '2px solid var(--brand-navy)' : '1px solid var(--border-strong)',
                      background: active ? 'var(--brand-lime-soft)' : '#ffffff',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <strong style={{ display: 'block', fontSize: '0.88rem', color: 'var(--brand-navy)' }}>
                      {opt.label}
                    </strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.35, display: 'block', marginTop: '0.2rem' }}>
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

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

        <p style={{ marginTop: '1.25rem', marginBottom: 0, textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--brand-navy)', fontWeight: 700, textDecoration: 'underline' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
