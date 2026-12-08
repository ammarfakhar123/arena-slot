import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { dealsApi, groundsApi } from '../../../services/arenaApi';
import { useToast } from '../../../context/ToastContext';
import { getTodayISO } from '../../../utils/format';
import ErrorState from '../../../components/ui/ErrorState';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import GroundAnchorTabs from '../../../components/ground-details/GroundAnchorTabs';

import GroundBannerSubPage from './subpages/GroundBannerSubPage';
import GroundOverviewSubPage from './subpages/GroundOverviewSubPage';
import GroundSlotsSubPage from './subpages/GroundSlotsSubPage';
import GroundDealsSubPage from './subpages/GroundDealsSubPage';
import GroundReviewsSubPage from './subpages/GroundReviewsSubPage';
import GroundBookingSubPage from './subpages/GroundBookingSubPage';

export default function GroundDetailsPage() {
  const { id } = useParams();
  const { pushToast } = useToast();

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [selectedSportId, setSelectedSportId] = useState(null);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [activeAnchor, setActiveAnchor] = useState('overview');

  const { data: ground, isLoading, isError, refetch } = useQuery({
    queryKey: ['ground-detail', id],
    queryFn: () => groundsApi.getGround(id),
  });

  const { data: dealsRes } = useQuery({
    queryKey: ['ground-deals', id],
    queryFn: () => dealsApi.listPublicDeals({ ground: id }),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (ground?.ground_sports?.length > 0 && !selectedSportId) {
      setSelectedSportId(ground.ground_sports[0].sport);
    }
  }, [ground, selectedSportId]);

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
  const startingPrice = activeGroundSport?.effective_price || ground.starting_price;
  const hasDeals = (dealsRes?.results || []).length > 0;

  return (
    <div style={{ background: 'var(--bg-secondary)', paddingBottom: '4rem' }}>
      <GroundBannerSubPage ground={ground} startingPrice={startingPrice} />

      <div className="container" style={{ paddingTop: '1.75rem' }}>
        <div className="as-detail-grid">
          <div style={{ display: 'grid', gap: '1.5rem', minWidth: 0 }}>
            <GroundAnchorTabs hasDeals={hasDeals} activeAnchor={activeAnchor} onSelect={scrollToSection} />
            <GroundOverviewSubPage ground={ground} />
            <GroundSlotsSubPage
              ground={ground}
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
              selectedSlots={selectedSlots}
              onSelectSlot={handleToggleSlot}
            />
            <GroundDealsSubPage groundId={id} />
            <GroundReviewsSubPage ground={ground} />
          </div>

          <GroundBookingSubPage
            ground={ground}
            startingPrice={startingPrice}
            activeGroundSport={activeGroundSport}
            selectedSportId={selectedSportId}
            selectedSlots={selectedSlots}
            onClearSlots={() => setSelectedSlots([])}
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
