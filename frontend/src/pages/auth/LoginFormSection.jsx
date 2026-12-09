import { useState } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';

export default function LoginFormSection({
  register,
  errors,
  isSubmitting,
  serverError,
  onSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <>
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

      <form onSubmit={onSubmit} style={{ display: 'grid', gap: '1rem' }} noValidate>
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
          <div style={{ position: 'relative' }}>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`form-control ${errors.password ? 'has-error' : ''}`}
              style={{ paddingRight: '2.6rem' }}
              placeholder="Enter your password"
              {...register('password', { required: 'Password is required' })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: 'transparent',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'inline-flex',
                padding: '0.2rem',
              }}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <span className="form-error">{errors.password.message}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
          <LogIn size={18} />
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </>
  );
}
