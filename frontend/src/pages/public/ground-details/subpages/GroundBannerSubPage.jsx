import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { followsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import GroundGallerySection from '../../../../components/ground-details/GroundGallerySection';
import GroundHeaderBanner from '../../../../components/ground-details/GroundHeaderBanner';

export default function GroundBannerSubPage({ ground, startingPrice }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const followMutation = useMutation({
    mutationFn: () => followsApi.toggleFollow(Number(ground.id)),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['ground-detail', String(ground.id)] });
      pushToast(res.followed ? 'Following this ground.' : 'Unfollowed ground.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Sign in as a Player to follow grounds.'), 'error'),
  });

  const handleToggleFollow = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/grounds/${ground.id}` } });
      return;
    }
    followMutation.mutate();
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      pushToast('Venue link copied to clipboard.', 'success');
    }
  };

  return (
    <>
      <GroundGallerySection images={ground.images} groundName={ground.name} />
      <GroundHeaderBanner
        ground={ground}
        startingPrice={startingPrice}
        onShare={handleShare}
        onToggleFollow={handleToggleFollow}
        followPending={followMutation.isPending}
      />
    </>
  );
}
