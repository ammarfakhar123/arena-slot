import { Link } from 'react-router-dom';

export default function AdminQuickActionsSection({ pendingGrounds, openSupportQueries }) {
  return (
    <div className="surface-card" style={{ padding: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
      <Link to="/admin/grounds" className="btn btn-primary btn-sm">Review Pending Grounds ({pendingGrounds})</Link>
      <Link to="/admin/feed" className="btn btn-navy btn-sm">Moderate Feed &amp; Reels</Link>
      <Link to="/admin/users" className="btn btn-outline btn-sm">Manage Users &amp; Warnings</Link>
      <Link to="/admin/bookings" className="btn btn-outline btn-sm">Inspect All Bookings</Link>
      <Link to="/admin/support" className="btn btn-outline btn-sm">Solve Support Queries ({openSupportQueries})</Link>
    </div>
  );
}
