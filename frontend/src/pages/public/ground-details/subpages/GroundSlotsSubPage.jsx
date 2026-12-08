import { useQuery } from '@tanstack/react-query';
import { slotsApi } from '../../../../services/arenaApi';
import GroundSlotsSection from '../../../../components/ground-details/GroundSlotsSection';

export default function GroundSlotsSubPage({
  ground,
  selectedSportId,
  onSelectSport,
  selectedDate,
  onSelectDate,
  selectedSlots,
  onSelectSlot,
}) {
  const { data: slots = [], isLoading: loadingSlots } = useQuery({
    queryKey: ['public-slots', String(ground.id), selectedDate, selectedSportId],
    queryFn: () =>
      slotsApi.listPublicSlots(ground.id, {
        date: selectedDate,
        ...(selectedSportId ? { sport_id: selectedSportId } : {}),
      }),
    enabled: Boolean(ground?.id && selectedDate),
  });

  return (
    <GroundSlotsSection
      groundSports={ground.ground_sports}
      selectedSportId={selectedSportId}
      onSelectSport={onSelectSport}
      selectedDate={selectedDate}
      onSelectDate={onSelectDate}
      slots={slots}
      selectedSlotIds={selectedSlots.map((s) => s.id)}
      onSelectSlot={onSelectSlot}
      loadingSlots={loadingSlots}
    />
  );
}
