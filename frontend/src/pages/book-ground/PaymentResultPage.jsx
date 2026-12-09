import { useLocation, useParams } from 'react-router-dom';
import PaymentResultCard from './PaymentResultCard';

export default function PaymentResultPage() {
  const { transactionId } = useParams();
  const location = useLocation();
  const payment = location.state?.payment;

  return (
    <div className="container" style={{ paddingBlock: '3.5rem', maxWidth: 620 }}>
      <PaymentResultCard transactionId={transactionId} payment={payment} />
    </div>
  );
}
