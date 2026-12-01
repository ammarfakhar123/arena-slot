import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, getDashboardRouteForRole } from '../../utils/format';

export default function LoginPage() {
  const { login } = useAuth();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values);
      pushToast(`Welcome back, ${user.name}.`, 'success');
      const redirectTo = location.state?.from;
      if (redirectTo && user.role === 'player') {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(getDashboardRouteForRole(user.role), { replace: true });
      }
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const fillDemoAccount = (email) => {
    setValue('email', email);
    setValue('password', 'ArenaSlot@2026');
  };

  return (
    <div className="container" style={{ paddingBlock: '3.5rem', display: 'grid', placeItems: 'center' }}>
      <div className="surface-card" style={{ width: '100%', maxWidth: 460, padding: '2rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="section-eyebrow">Account Access</span>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>Sign in to ArenaSlot</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', margin: 0 }}>
            Access your Player bookings, Ground Owner portal, or Host schedule.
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
            <label htmlFor="login-email" className="form-label">Email address</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={`form-control ${errors.email ? 'has-error' : ''}`}
              placeholder="name@example.pk"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && <span className="form-error">{errors.email.message}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="login-password" className="form-label">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              className={`form-control ${errors.password ? 'has-error' : ''}`}
              placeholder="Enter your password"
              {...register('password', { required: 'Password is required' })}
            />
            {errors.password && <span className="form-error">{errors.password.message}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
            <LogIn size={18} />
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.5rem',
            padding: '0.9rem',
            borderRadius: '8px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-neutral)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-navy)', marginBottom: '0.5rem' }}>
            <ShieldCheck size={15} color="var(--brand-lime-active)" />
            Development Test Accounts (Seed Data)
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemoAccount('player1@arenaslot.pk')}>
              Player
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemoAccount('owner1@arenaslot.pk')}>
              Ground Owner
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemoAccount('host1@arenaslot.pk')}>
              Host
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemoAccount('admin@arenaslot.pk')}>
              Admin
            </button>
          </div>
        </div>

        <p style={{ marginTop: '1.25rem', marginBottom: 0, textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          New to ArenaSlot?{' '}
          <Link to="/register" style={{ color: 'var(--brand-navy)', fontWeight: 700, textDecoration: 'underline' }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
