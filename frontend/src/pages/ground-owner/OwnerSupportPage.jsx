import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groundsApi, supportApi } from '../../services/arenaApi';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../utils/format';
import SupportRequestForm from './SupportRequestForm';
import SupportRequestList from './SupportRequestList';

export default function OwnerSupportPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ ground: '', subject: '', category: 'Ground Approval', description: '' });

  const { data: grounds = [] } = useQuery({ queryKey: ['owner-grounds'], queryFn: groundsApi.listMyGrounds });
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['owner-support'],
    queryFn: supportApi.listMyRequests,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      supportApi.createRequest({
        ...form,
        ground: form.ground ? Number(form.ground) : null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-support'] });
      pushToast('Support request submitted.', 'success');
      setForm({ ground: '', subject: '', category: 'General', description: '' });
    },
    onError: (err) => pushToast(extractErrorMessage(err, 'Could not submit request.'), 'error'),
  });

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Owner Support Desk</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Submit support requests regarding ground verification, payouts, or scheduling and track Admin responses.
        </p>
      </div>

      <SupportRequestForm
        form={form}
        setForm={setForm}
        grounds={grounds}
        onSubmit={() => createMutation.mutate()}
        pending={createMutation.isPending}
      />

      <SupportRequestList
        requests={data?.results || []}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
      />
    </div>
  );
}
