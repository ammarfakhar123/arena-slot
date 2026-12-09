import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, getDashboardRouteForRole } from '../../utils/format';
import LoginFormSection from './LoginFormSection';
import DemoAccountsSection from './DemoAccountsSection';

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
        <LoginFormSection
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          serverError={serverError}
          onSubmit={handleSubmit(onSubmit)}
        />

        <DemoAccountsSection onSelectDemo={fillDemoAccount} />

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
