import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage, getDashboardRouteForRole } from '../../../../utils/format';
import LoginFormSection from '../../../../components/auth/LoginFormSection';
import DemoAccountsSection from '../../../../components/auth/DemoAccountsSection';

export default function LoginFormSubPage() {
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
    <>
      <LoginFormSection
        register={register}
        errors={errors}
        isSubmitting={isSubmitting}
        serverError={serverError}
        onSubmit={handleSubmit(onSubmit)}
      />
      <DemoAccountsSection onSelectDemo={fillDemoAccount} />
    </>
  );
}
