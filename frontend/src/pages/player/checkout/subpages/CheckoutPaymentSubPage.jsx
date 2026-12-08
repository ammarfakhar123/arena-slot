import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { paymentsApi } from '../../../../services/arenaApi';
import { useAuth } from '../../../../context/AuthContext';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import CheckoutPaymentSection from '../../../../components/checkout/CheckoutPaymentSection';

export default function CheckoutPaymentSubPage({
  booking,
  bookingId,
  gatewaySession,
  onGatewaySession,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [phone, setPhone] = useState(user?.phone || '');

  const initiateMutation = useMutation({
    mutationFn: () =>
      paymentsApi.initiatePayment({
        booking_id: Number(bookingId),
        idempotency_key: `bkg-${bookingId}-${Date.now()}`,
        phone,
      }),
    onSuccess: (res) => {
      if (res.gateway?.already_confirmed) {
        navigate(`/payment/result/${res.payment.transaction_id}`, { state: { payment: res.payment } });
        return;
      }
      onGatewaySession(res);
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Unable to initiate payment.'), 'error'),
  });

  const verifyMutation = useMutation({
    mutationFn: (simulatedOutcome) =>
      paymentsApi.verifyPayment({
        transaction_id: gatewaySession.payment.transaction_id,
        verification_token: gatewaySession.gateway.verification_token,
        simulated_outcome: simulatedOutcome,
      }),
    onSuccess: (payment) =>
      navigate(`/payment/result/${payment.transaction_id}`, { state: { payment } }),
    onError: (err) => pushToast(extractErrorMessage(err, 'Payment verification failed.'), 'error'),
  });

  return (
    <CheckoutPaymentSection
      booking={booking}
      phone={phone}
      onPhoneChange={setPhone}
      gatewaySession={gatewaySession}
      onInitiate={() => initiateMutation.mutate()}
      initiatePending={initiateMutation.isPending}
      onVerify={(outcome) => verifyMutation.mutate(outcome)}
      verifyPending={verifyMutation.isPending}
    />
  );
}
