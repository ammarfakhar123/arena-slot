const STATUS_MAP = {
  available: { label: 'Available', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  reserved: { label: 'Reserved', bg: '#fffaeb', text: '#b54708', border: '#fedf89' },
  booked: { label: 'Booked', bg: '#fef3f2', text: '#b42318', border: '#fecdca' },
  blocked: { label: 'Blocked', bg: '#f2f4f7', text: '#475467', border: '#d0d5dd' },
  pending: { label: 'Pending', bg: '#fffaeb', text: '#b54708', border: '#fedf89' },
  awaiting_payment: { label: 'Awaiting Payment', bg: '#fffaeb', text: '#b54708', border: '#fedf89' },
  confirmed: { label: 'Confirmed', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  completed: { label: 'Completed', bg: '#eff8ff', text: '#175cd3', border: '#b2ddff' },
  cancelled: { label: 'Cancelled', bg: '#fef3f2', text: '#b42318', border: '#fecdca' },
  expired: { label: 'Expired', bg: '#f2f4f7', text: '#475467', border: '#d0d5dd' },
  initiated: { label: 'Initiated', bg: '#eff8ff', text: '#175cd3', border: '#b2ddff' },
  successful: { label: 'Successful', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  failed: { label: 'Failed', bg: '#fef3f2', text: '#b42318', border: '#fecdca' },
  refunded: { label: 'Refunded', bg: '#eff8ff', text: '#175cd3', border: '#b2ddff' },
  submitted: { label: 'Submitted', bg: '#eff8ff', text: '#175cd3', border: '#b2ddff' },
  pending_review: { label: 'Pending Review', bg: '#fffaeb', text: '#b54708', border: '#fedf89' },
  approved: { label: 'Approved', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  rejected: { label: 'Rejected', bg: '#fef3f2', text: '#b42318', border: '#fecdca' },
  suspended: { label: 'Suspended', bg: '#f2f4f7', text: '#475467', border: '#d0d5dd' },
  active: { label: 'Active', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  open: { label: 'Open', bg: '#eff8ff', text: '#175cd3', border: '#b2ddff' },
  in_progress: { label: 'In Progress', bg: '#fffaeb', text: '#b54708', border: '#fedf89' },
  resolved: { label: 'Resolved', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  closed: { label: 'Closed', bg: '#f2f4f7', text: '#475467', border: '#d0d5dd' },
  paid: { label: 'Paid', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  accepted: { label: 'Accepted', bg: '#ecfdf3', text: '#067647', border: '#abefc6' },
  edited: { label: 'Edited by Admin', bg: '#eff8ff', text: '#175cd3', border: '#b2ddff' },
  none: { label: 'Inactive', bg: '#f2f4f7', text: '#475467', border: '#d0d5dd' },
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const cfg = STATUS_MAP[key] || {
    label: status || 'Unknown',
    bg: '#f2f4f7',
    text: '#475467',
    border: '#d0d5dd',
  };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '0.2rem 0.6rem',
        fontSize: '0.76rem',
        fontWeight: 600,
        borderRadius: '6px',
        backgroundColor: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {label || cfg.label}
    </span>
  );
}
