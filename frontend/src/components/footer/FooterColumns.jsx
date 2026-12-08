import { Link } from 'react-router-dom';

const FOOTER_GROUPS = [
  {
    title: 'Marketplace',
    links: [
      { to: '/grounds', label: 'Explore Grounds' },
      { to: '/sports', label: 'Browse Sports' },
      { to: '/deals', label: 'Deals & Updates' },
      { to: '/grounds?sport=cricket', label: 'Cricket Grounds' },
      { to: '/grounds?sport=padel', label: 'Padel Courts' },
    ],
  },
  {
    title: 'Facility Partners',
    links: [
      { to: '/register?role=ground_owner', label: 'List Your Ground' },
      { to: '/login', label: 'Ground Owner Portal' },
      { to: '/login', label: 'Host Portal Login' },
    ],
  },
  {
    title: 'Account & Support',
    links: [
      { to: '/login', label: 'Sign In' },
      { to: '/register', label: 'Create Player Account' },
      { to: '/player/bookings', label: 'My Bookings' },
      { to: '/owner/support', label: 'Owner Support Desk' },
    ],
  },
];

export default function FooterColumns() {
  return (
    <>
      {FOOTER_GROUPS.map((group) => (
        <div key={group.title}>
          <h4 className="ds-footer-heading">{group.title}</h4>
          <ul className="ds-footer-links">
            {group.links.map((item) => (
              <li key={`${group.title}-${item.label}`}>
                <Link to={item.to}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
