import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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

export function DemandForecastChart({ forecastData }) {
  if (!forecastData || !forecastData.has_sufficient_data) {
    return (
      <EmptyState
        title="Insufficient Historical Data for Forecasting"
        description={
          forecastData?.notice ||
          'Once confirmed or completed bookings exist, ArenaSlot will display historical vs. predicted demand.'
        }
      />
    );
  }

  const combined = [
    ...(forecastData.historical || []).map((pt) => ({
      date: pt.date,
      historical: pt.bookings,
      predicted: null,
    })),
    ...(forecastData.forecast || []).map((pt) => ({
      date: pt.date,
      historical: null,
      predicted: pt.predicted_bookings,
    })),
  ];

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      <div className="surface-card" style={{ padding: '1.25rem' }}>
        <div style={{ marginBottom: '0.75rem' }}>
          <h3 style={{ fontSize: '1rem', margin: '0 0 0.25rem' }}>Historical Demand vs. 7-Day Forecast</h3>
          <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {forecastData.notice}
          </p>
        </div>
        <div style={{ width: '100%', height: 290 }}>
          <ResponsiveContainer>
            <LineChart data={combined}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" fontSize={11} />
              <YAxis fontSize={12} allowDecimals />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="historical"
                name="Observed Bookings (Historical)"
                stroke="#010120"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="predicted"
                name="Predicted Demand (Forecast)"
                stroke="#89c601"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={{ r: 4 }}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {forecastData.by_time_bucket?.length > 0 && (
        <div className="surface-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.85rem' }}>Demand by Time Period</h3>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <BarChart data={forecastData.by_time_bucket}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="period" fontSize={11} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="bookings" name="Bookings" fill="#010120" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
