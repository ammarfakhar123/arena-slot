import { Link } from 'react-router-dom';

export default function HostQuickLinksBar() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
      <Link to="/host/slots" className="btn btn-primary btn-sm">Open Slot Calendar</Link>
      <Link to="/host/bookings" className="btn btn-outline btn-sm">Inspect All Bookings</Link>
      <Link to="/host/deals" className="btn btn-outline btn-sm">Post Ground Update</Link>
    </div>
  );
}
