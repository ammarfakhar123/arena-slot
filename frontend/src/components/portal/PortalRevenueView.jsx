import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Banknote, Percent, Wallet } from 'lucide-react';
import { revenueApi } from '../../services/arenaApi';
import { formatDateShort, formatPKR } from '../../utils/format';
import StatCard from '../ui/StatCard';
import DataTable from '../ui/DataTable';
import StatusBadge from '../ui/StatusBadge';
import LoadingSkeleton from '../ui/LoadingSkeleton';
import ErrorState from '../ui/ErrorState';

export default function PortalRevenueView({ grounds = [], isHost = false }) {
  const [groundFilter, setGroundFilter] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['revenue-summary', groundFilter],
    queryFn: () => revenueApi.getSummary(groundFilter ? { ground: groundFilter } : {}),
  });

  if (isLoading) return <LoadingSkeleton height={280} />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const { totals, by_ground = [], monthly_trends = [], recent_records = [], payouts = [], configured_commission_rate } = data;
  const pct = `${(Number(configured_commission_rate) * 100).toFixed(0)}%`;

  const recordCols = [
    { key: 'booking_reference', header: 'Booking Ref', render: (r) => <strong>{r.booking_reference}</strong> },
    { key: 'ground_name', header: 'Ground' },
    { key: 'transaction_id', header: 'Payment Tx' },
    { key: 'gross_amount', header: 'Gross Booking', render: (r) => formatPKR(r.gross_amount) },
    { key: 'platform_share', header: `Platform Share (${pct})`, render: (r) => formatPKR(r.platform_share) },
    { key: 'owner_share', header: 'Net Ground Share', render: (r) => <strong>{formatPKR(r.owner_share)}</strong> },
    { key: 'recorded_at', header: 'Recorded', render: (r) => formatDateShort(r.recorded_at) },
  ];

  const payoutCols = [
    { key: 'ground_name', header: 'Ground' },
    { key: 'period_label', header: 'Period' },
    { key: 'amount', header: 'Amount', render: (r) => <strong>{formatPKR(r.amount)}</strong> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'reference_note', header: 'Reference' },
  ];

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          {isHost
            ? 'Scoped financial summary for your assigned grounds only. Configured platform commission rate: ' + pct
            : 'Verified booking revenue separated into gross volume, configured platform share (' + pct + '), and owner net earnings.'}
        </p>
        {grounds.length > 0 && (
          <select
            className="form-control"
            style={{ width: 'auto', minWidth: 220 }}
            value={groundFilter}
            onChange={(e) => setGroundFilter(e.target.value)}
          >
            <option value="">All Managed Grounds</option>
            {grounds.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <StatCard
          label="Gross Booking Volume"
          value={formatPKR(totals.gross_revenue)}
          hint={`${totals.verified_bookings} verified transactions`}
          icon={Banknote}
        />
        <StatCard
          label={`Platform Share (${pct})`}
          value={formatPKR(totals.platform_share)}
          hint="Configured platform commission"
          icon={Percent}
        />
        <StatCard
          label={isHost ? 'Net Ground Earnings (Assigned)' : 'Net Owner Earnings'}
          value={formatPKR(totals.net_owner_earnings)}
          hint="Gross revenue minus platform share"
          icon={Wallet}
          accent
        />
      </div>

      {monthly_trends.length > 0 && (
        <div className="surface-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.85rem' }}>Monthly Revenue Breakdown</h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={monthly_trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="owner_share" name="Net Ground Share (PKR)" fill="#89c601" radius={[6, 6, 0, 0]} />
                <Bar dataKey="platform_share" name="Platform Share (PKR)" fill="#010120" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {by_ground.length > 0 && (
        <div>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Ground-wise Earnings</h3>
          <DataTable
            keyField="ground_id"
            columns={[
              { key: 'ground__name', header: 'Ground' },
              { key: 'bookings_count', header: 'Verified Bookings' },
              { key: 'gross_amount', header: 'Gross Revenue', render: (r) => formatPKR(r.gross_amount) },
              { key: 'platform_share', header: 'Platform Share', render: (r) => formatPKR(r.platform_share) },
              { key: 'owner_share', header: 'Net Earnings', render: (r) => <strong>{formatPKR(r.owner_share)}</strong> },
            ]}
            rows={by_ground}
          />
        </div>
      )}

      <div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Verified Transaction Ledger</h3>
        <DataTable
          columns={recordCols}
          rows={recent_records}
          emptyTitle="No revenue records yet"
          emptyDescription="Verified Easypaisa booking payments will appear in this ledger."
        />
      </div>

      <div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Payout Records</h3>
        <DataTable
          columns={payoutCols}
          rows={payouts}
          emptyTitle="No payout disbursements recorded yet"
          emptyDescription="Payout records generated by platform accounting will appear here."
        />
      </div>
    </div>
  );
}
