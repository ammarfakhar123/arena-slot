import { useLocation, useParams } from 'react-router-dom';
import PaymentResultCard from '../../../../components/payment-result/PaymentResultCard';

export default function PaymentStatusSubPage() {
  const { transactionId } = useParams();
  const location = useLocation();
  const payment = location.state?.payment;

  return <PaymentResultCard transactionId={transactionId} payment={payment} />;
}
