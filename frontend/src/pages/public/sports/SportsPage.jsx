import SportsHeroSubPage from './subpages/SportsHeroSubPage';
import SportsGridSubPage from './subpages/SportsGridSubPage';

export default function SportsPage() {
  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <SportsHeroSubPage />
      <SportsGridSubPage />
    </div>
  );
}
