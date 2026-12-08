import GroundOverviewSection from '../../../../components/ground-details/GroundOverviewSection';
import GroundAmenitiesSection from '../../../../components/ground-details/GroundAmenitiesSection';

export default function GroundOverviewSubPage({ ground }) {
  return (
    <>
      <GroundOverviewSection description={ground.description} />
      <GroundAmenitiesSection facilities={ground.facilities} />
    </>
  );
}
