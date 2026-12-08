import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage, getDashboardRouteForRole } from '../../../../utils/format';
import RegisterFormSection from '../../../../components/auth/RegisterFormSection';

export default function RegisterFormSubPage() {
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
    <RegisterFormSection
      register={register}
      errors={errors}
      isSubmitting={isSubmitting}
      serverError={serverError}
      selectedRole={selectedRole}
      onSelectRole={(role) => setValue('role', role)}
      onSubmit={handleSubmit(onSubmit)}
    />
  );
}
