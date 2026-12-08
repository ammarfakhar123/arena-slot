import DataTable from '../../ui/DataTable';
import { formatPKR } from '../../../utils/format';

export default function AnalyticsTablesSection({ groundPerformance, sportPerformance }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
      <div>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.65rem' }}>Ground Performance</h3>
        <DataTable
          keyField="ground_id"
          columns={[
            { key: 'ground__name', header: 'Ground' },
            { key: 'bookings', header: 'Bookings' },
            { key: 'revenue', header: 'Gross Revenue', render: (r) => formatPKR(r.revenue) },
          ]}
          rows={groundPerformance || []}
        />
      </div>
      <div>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.65rem' }}>Sport Performance</h3>
        <DataTable
          keyField="sport__name"
          columns={[
            { key: 'sport__name', header: 'Sport' },
            { key: 'bookings', header: 'Bookings' },
            { key: 'revenue', header: 'Gross Revenue', render: (r) => formatPKR(r.revenue) },
          ]}
          rows={sportPerformance || []}
        />
      </div>
    </div>
  );
}
