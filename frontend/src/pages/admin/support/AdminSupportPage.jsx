import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../../services/arenaApi';
import LoadingSkeleton from '../../../components/ui/LoadingSkeleton';
import { AdminSupportTableSubPage, AdminSupportReplySubPage } from './subpages/AdminSupportSubPages';

export default function AdminSupportPage() {
  const [activeTicket, setActiveTicket] = useState(null);
  const [reply, setReply] = useState('');
  const [statusVal, setStatusVal] = useState('resolved');

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['admin-support'],
    queryFn: adminApi.listSupport,
  });

  if (isLoading) return <LoadingSkeleton height={300} />;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Support Queries &amp; Helpdesk</h1>
        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Respond to and resolve queries submitted by Ground Owners and users.
        </p>
      </div>

      <AdminSupportTableSubPage
        tickets={tickets}
        onSelectTicket={(r) => {
          setActiveTicket(r);
          setReply(r.admin_reply || '');
          setStatusVal(r.status === 'open' ? 'resolved' : r.status);
        }}
      />

      <AdminSupportReplySubPage
        activeTicket={activeTicket}
        statusVal={statusVal}
        onStatusChange={setStatusVal}
        reply={reply}
        onReplyChange={setReply}
        onClose={() => {
          setActiveTicket(null);
          setReply('');
        }}
      />
    </div>
  );
}
