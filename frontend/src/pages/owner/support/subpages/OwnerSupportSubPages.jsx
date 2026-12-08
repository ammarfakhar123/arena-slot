import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { groundsApi, supportApi } from '../../../../services/arenaApi';
import { useToast } from '../../../../context/ToastContext';
import { extractErrorMessage } from '../../../../utils/format';
import SupportRequestForm from '../../../../components/owner/support/SupportRequestForm';
import SupportRequestList from '../../../../components/owner/support/SupportRequestList';

export function SupportFormSubPage() {
  const { pushToast } = useToast();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ ground: '', subject: '', category: 'Ground Approval', description: '' });

  const { data: grounds = [] } = useQuery({ queryKey: ['owner-grounds'], queryFn: groundsApi.listMyGrounds });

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
    <SupportRequestForm
      form={form}
      setForm={setForm}
      grounds={grounds}
      onSubmit={() => createMutation.mutate()}
      pending={createMutation.isPending}
    />
  );
}

export function SupportHistorySubPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['owner-support'],
    queryFn: supportApi.listMyRequests,
  });

  return (
    <SupportRequestList
      requests={data?.results || []}
      isLoading={isLoading}
      isError={isError}
      onRetry={refetch}
    />
  );
}
