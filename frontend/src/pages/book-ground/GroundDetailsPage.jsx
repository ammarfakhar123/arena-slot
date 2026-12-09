import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  bookingsApi,
  chatApi,
  dealsApi,
  followsApi,
  groundsApi,
  reviewsApi,
  slotsApi,
} from '../../services/arenaApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, getTodayISO } from '../../utils/format';
import ErrorState from '../../components/ui/ErrorState';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

import GroundGallerySection from './GroundGallerySection';
import GroundHeaderBanner from './GroundHeaderBanner';
import GroundAnchorTabs from './GroundAnchorTabs';
import GroundOverviewSection from './GroundOverviewSection';
import GroundAmenitiesSection from './GroundAmenitiesSection';
import GroundSlotsSection from './GroundSlotsSection';
import GroundDealsSection from './GroundDealsSection';
import GroundReviewsSection from './GroundReviewsSection';
import GroundBookingSidebar from './GroundBookingSidebar';

export default function GroundDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { pushToast } = useToast();
  const queryClient = useQueryClient();

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedSportId, setSelectedSportId] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [activeAnchor, setActiveAnchor] = useState('overview');

  const { data: ground, isLoading, isError, refetch } = useQuery({
    queryKey: ['ground-detail', id],
    queryFn: () => groundsApi.getGround(id),
  });

  useEffect(() => {
    if (ground?.ground_sports?.length > 0 && !selectedSportId) {
      setSelectedSportId(ground.ground_sports[0].sport);
    }
  }, [ground, selectedSportId]);

  const { data: slots = [], isLoading: loadingSlots, refetch: refetchSlots } = useQuery({
    queryKey: ['public-slots', id, selectedDate, selectedSportId],
    queryFn: () =>
      slotsApi.listPublicSlots(id, {
        date: selectedDate,
        ...(selectedSportId ? { sport_id: selectedSportId } : {}),
      }),
    enabled: Boolean(id && selectedDate),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['ground-reviews', id],
    queryFn: () => reviewsApi.listGroundReviews(id),
    enabled: Boolean(id),
  });

  const { data: dealsRes } = useQuery({
    queryKey: ['ground-deals', id],
    queryFn: () => dealsApi.listPublicDeals({ ground: id }),
    enabled: Boolean(id),
  });

  const followMutation = useMutation({
    mutationFn: () => followsApi.toggleFollow(Number(id)),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['ground-detail', id] });
      pushToast(res.followed ? 'Following this ground.' : 'Unfollowed ground.', 'success');
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Sign in as a Player to follow grounds.'), 'error'),
  });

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
      setSelectedSlots([]);
      refetchSlots();
    },
  });

  const chatMutation = useMutation({
    mutationFn: () =>
      chatApi.startThread({
        ground_id: Number(id),
        message: `Hi! I'm interested in booking ${ground?.name} and would like to discuss pricing or timing.`,
      }),
    onSuccess: (thread) => navigate('/player/messages', { state: { threadId: thread.id } }),
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not start chat.'), 'error'),
  });

  // Keep selected hours sorted chronologically and capped at 3 hours per booking
  const handleToggleSlot = (slot) => {
    setSelectedSlots((prev) => {
      if (prev.some((s) => s.id === slot.id)) return prev.filter((s) => s.id !== slot.id);
      if (prev.length >= 3) {
        pushToast('You can book up to 3 hours in a single reservation.', 'error');
        return prev;
      }
      return [...prev, slot].sort((a, b) => a.start_time.localeCompare(b.start_time));
    });
  };

  // Shared guard for player-only actions (Follow, Chat, Book)
  const ensurePlayerReady = (playerOnlyErrorMsg) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/grounds/${id}` } });
      return false;
    }
    if (playerOnlyErrorMsg && user?.role !== 'player') {
      pushToast(playerOnlyErrorMsg, 'error');
      return false;
    }
    return true;
  };

  const handleToggleFollow = () => {
    if (ensurePlayerReady()) followMutation.mutate();
  };

  const handleStartChat = () => {
    if (ensurePlayerReady('Negotiation chats can only be started from a Player account.')) {
      chatMutation.mutate();
    }
  };

  const handleProceedToBooking = () => {
    if (ensurePlayerReady('Bookings can only be created from a Player account.') && selectedSlots.length > 0) {
      bookMutation.mutate();
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      pushToast('Venue link copied to clipboard.', 'success');
    }
  };

  const scrollToSection = (sectionId) => {
    setActiveAnchor(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (isLoading) {
    return (
      <div className="container" style={{ paddingBlock: '2rem', display: 'grid', gap: '1.25rem' }}>
        <LoadingSkeleton height={340} />
        <LoadingSkeleton height={160} />
      </div>
    );
  }

  if (isError || !ground) {
    return (
      <div className="container" style={{ paddingBlock: '3rem' }}>
        <ErrorState
          title="Ground unavailable"
          message="This ground could not be loaded or is not currently approved for public booking."
          onRetry={refetch}
        />
      </div>
    );
  }

  const activeGroundSport =
    ground.ground_sports?.find((gs) => gs.sport === selectedSportId) || ground.ground_sports?.[0];
  const deals = dealsRes?.results || [];
  const startingPrice = activeGroundSport?.effective_price || ground.starting_price;

  return (
    <div style={{ background: 'var(--bg-secondary)', paddingBottom: '4rem' }}>
      <GroundGallerySection images={ground.images} groundName={ground.name} />
      <GroundHeaderBanner
        ground={ground}
        startingPrice={startingPrice}
        onShare={handleShare}
        onToggleFollow={handleToggleFollow}
        followPending={followMutation.isPending}
      />

      <div className="container" style={{ paddingTop: '1.75rem' }}>
        <div className="as-detail-grid">
          <div style={{ display: 'grid', gap: '1.5rem', minWidth: 0 }}>
            <GroundAnchorTabs hasDeals={deals.length > 0} activeAnchor={activeAnchor} onSelect={scrollToSection} />
            <GroundOverviewSection description={ground.description} />
            <GroundAmenitiesSection facilities={ground.facilities} />
            <GroundSlotsSection
              groundSports={ground.ground_sports}
              selectedSportId={selectedSportId}
              onSelectSport={(sportId) => {
                setSelectedSportId(sportId);
                setSelectedSlots([]);
              }}
              selectedDate={selectedDate}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setSelectedSlots([]);
              }}
              slots={slots}
              selectedSlotIds={selectedSlots.map((s) => s.id)}
              onSelectSlot={handleToggleSlot}
              loadingSlots={loadingSlots}
            />
            <GroundDealsSection deals={deals} />
            <GroundReviewsSection ground={ground} reviews={reviews} />
          </div>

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
        </div>
      </div>

      <style>{`
        .as-detail-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.5rem;
          align-items: start;
        }
        @media (min-width: 980px) {
          .as-detail-grid {
            grid-template-columns: minmax(0, 1fr) 340px;
          }
          .as-sticky-booking {
            position: sticky;
            top: 90px;
          }
        }
      `}</style>
    </div>
  );
}
