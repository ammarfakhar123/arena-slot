import { useForm } from 'react-hook-form';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import EditProfileFormSection from '../../../../components/profile/EditProfileFormSection';

export default function ProfileEditSubPage({ isOpen, onClose }) {
  const { user, updateProfile } = useAuth();
  const { pushToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      phone: user?.phone || '',
      city: user?.city || 'Lahore',
      preferred_sport: user?.preferred_sport || '',
    },
  });

  if (!isOpen) return null;

  const onSubmit = async (values) => {
    try {
      await updateProfile(values);
      onClose();
      pushToast('Profile updated successfully.', 'success');
    } catch (err) {
      pushToast(extractErrorMessage(err, 'Unable to update profile.'), 'error');
    }
  };

  return (
    <EditProfileFormSection
      register={register}
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit(onSubmit)}
    />
  );
}
