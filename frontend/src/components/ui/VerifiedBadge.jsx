/** Verified badge tick: 'blue' for Blue Tick (Official / 1k+ Permanent / PKR 100/mo), 'grey' for Grey Verified. */
export default function VerifiedBadge({ badge = 'none', size = 16 }) {
  if (badge !== 'blue' && badge !== 'grey') return null;

  const isBlue = badge === 'blue';
  const fill = isBlue ? '#1d9bf0' : '#64748b';
  const title = isBlue ? 'Blue Verified Tick' : 'Grey Verified Account / Venue';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={title}
      title={title}
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="10.5" fill={fill} />
      <path
        d="M7.6 12.4l2.8 2.8 6-6.2"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
