import DealsHeaderSubPage from './subpages/DealsHeaderSubPage';
import DealsPromoSubPage from './subpages/DealsPromoSubPage';

export default function DealsPage() {
  return (
    <div className="container" style={{ paddingBlock: '2.5rem 4rem' }}>
      <DealsHeaderSubPage />
      <DealsPromoSubPage />
    </div>
  );
}
