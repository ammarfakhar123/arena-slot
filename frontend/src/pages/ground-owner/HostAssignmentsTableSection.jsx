import { Trash2 } from 'lucide-react';
import DataTable from '../../components/ui/DataTable';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import ErrorState from '../../components/ui/ErrorState';

export default function HostAssignmentsTableSection({
  assignments,
  isLoading,
  isError,
  onRetry,
  onToggleActive,
  onDelete,
}) {
  const columns = [
    { key: 'host_name', header: 'Host Name', render: (r) => <strong>{r.host_name}</strong> },
    { key: 'host_email', header: 'Email' },
    { key: 'ground_name', header: 'Assigned Ground', render: (r) => `${r.ground_name} (${r.ground_city})` },
    {
      key: 'is_active',
      header: 'Access',
      render: (r) => <StatusBadge status={r.is_active ? 'active' : 'suspended'} label={r.is_active ? 'Active' : 'Paused'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onToggleActive({ id: r.id, is_active: !r.is_active })}
          >
            {r.is_active ? 'Pause' : 'Activate'}
          </button>
          <button type="button" className="btn btn-danger btn-sm" aria-label="Remove host" onClick={() => onDelete(r.id)}>
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  if (isLoading) return <LoadingSkeleton height={220} />;
  if (isError) return <ErrorState onRetry={onRetry} />;

  return (
    <DataTable
      columns={columns}
      rows={assignments}
      emptyTitle="No hosts assigned yet"
      emptyDescription="Assign a Host above to delegate daily schedule and booking management."
    />
  );
}
