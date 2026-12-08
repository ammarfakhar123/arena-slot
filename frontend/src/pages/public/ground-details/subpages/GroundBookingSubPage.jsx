import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { bookingsApi, chatApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import GroundBookingSidebar from '../../../../components/ground-details/GroundBookingSidebar';

export default function GroundBookingSubPage({
  ground,
  startingPrice,
  activeGroundSport,
  selectedSportId,
  selectedSlots,
  onClearSlots,
}) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const bookMutation = useMutation({
    mutationFn: () =>
      bookingsApi.createBooking({
        slot_id: selectedSlots[0].id,
        slot_ids: selectedSlots.map((s) => s.id),
        sport_id: selectedSportId,
      }),
    onSuccess: (booking) => navigate(`/checkout/${booking.id}`),
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Could not reserve selected slots.'), 'error');
      onClearSlots();
      queryClient.invalidateQueries({ queryKey: ['public-slots', String(ground.id)] });
    },
  });

  const chatMutation = useMutation({
    mutationFn: () =>
      chatApi.startThread({
        ground_id: Number(ground.id),
        message: `Hi! I'm interested in booking ${ground?.name} and would like to discuss pricing or timing.`,
      }),
    onSuccess: (thread) => navigate('/player/messages', { state: { threadId: thread.id } }),
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start chat.'), 'error'),
  });

  const handleStartChat = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/grounds/${ground.id}` } });
      return;
    }
    if (user?.role !== 'player') {
      pushToast('Negotiation chats can only be started from a Player account.', 'error');
      return;
    }
    chatMutation.mutate();
  };

  const handleProceedToBooking = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/grounds/${ground.id}` } });
      return;
    }
    if (user?.role !== 'player') {
      pushToast('Bookings can only be created from a Player account.', 'error');
      return;
    }
    if (selectedSlots.length > 0) bookMutation.mutate();
  };

  return (
    <GroundBookingSidebar
      ground={ground}
      startingPrice={startingPrice}
      activeGroundSport={activeGroundSport}
      selectedSlots={selectedSlots}
      bookingPending={bookMutation.isPending}
      chatPending={chatMutation.isPending}
      onProceedToBooking={handleProceedToBooking}
      onStartChat={handleStartChat}
    />
  );
}
