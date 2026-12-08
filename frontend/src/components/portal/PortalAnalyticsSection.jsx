import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import EmptyState from '../ui/EmptyState';

export function BookingTrendChart({ data = [] }) {
  if (!data.length) {
    return <EmptyState title="No booking trend data yet" description="Charts populate automatically once bookings are recorded." />;
  }

  return (
    <div className="surface-card" style={{ padding: '1.25rem' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '0.9rem' }}>Monthly Booking &amp; Revenue Trends</h3>
      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" fontSize={12} />
            <YAxis yAxisId="left" fontSize={12} />
            <YAxis yAxisId="right" orientation="right" fontSize={12} />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="bookings" name="Bookings" fill="#010120" radius={[6, 6, 0, 0]} />
            <Bar yAxisId="right" dataKey="gross_revenue" name="Gross Revenue (PKR)" fill="#89c601" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
