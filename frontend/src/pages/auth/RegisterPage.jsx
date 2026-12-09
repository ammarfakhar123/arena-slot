import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, getDashboardRouteForRole } from '../../utils/format';
import RegisterFormSection from './RegisterFormSection';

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
        <RegisterFormSection
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          serverError={serverError}
          selectedRole={selectedRole}
          onSelectRole={(role) => setValue('role', role)}
          onSubmit={handleSubmit(onSubmit)}
        />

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
