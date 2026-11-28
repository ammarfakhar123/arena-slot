import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import logoDarkImg from '../../assets/logos/arenaslot-logo-dark.png';
import footerPitchImg from '../../assets/images/footer-pitch.png';

export default function Footer() {
  return (
    <footer className="ds-footer">
      <div className="container ds-footer-grid">
        <div className="ds-footer-brand-col">
          <Link to="/" style={{ display: 'inline-block', width: 'fit-content' }}>
            <img src={logoDarkImg} alt="ArenaSlot" style={{ height: 40, width: 'auto' }} />
          </Link>
          <p className="ds-footer-desc">
            Pakistan&apos;s sports ground and indoor court booking marketplace connecting players,
            ground owners, and facility hosts with live scheduling and Easypaisa checkout.
          </p>
          <div className="ds-footer-contacts">
            <div className="ds-footer-contact-item">
              <span className="ds-footer-contact-icon">
                <Phone size={15} />
              </span>
              <div>
                <small>Call Us</small>
                <strong>+92 300 000 2026</strong>
              </div>
            </div>
            <div className="ds-footer-contact-item">
              <span className="ds-footer-contact-icon">
                <Mail size={15} />
              </span>
              <div>
                <small>Email Us</small>
                <strong>support@arenaslot.pk</strong>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="ds-footer-heading">Marketplace</h4>
          <ul className="ds-footer-links">
            <li><Link to="/grounds">Explore Grounds</Link></li>
            <li><Link to="/sports">Browse Sports</Link></li>
            <li><Link to="/deals">Deals &amp; Updates</Link></li>
            <li><Link to="/grounds?sport=cricket">Cricket Grounds</Link></li>
            <li><Link to="/grounds?sport=padel">Padel Courts</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="ds-footer-heading">Facility Partners</h4>
          <ul className="ds-footer-links">
            <li><Link to="/register?role=ground_owner">List Your Ground</Link></li>
            <li><Link to="/login">Ground Owner Portal</Link></li>
            <li><Link to="/login">Host Portal Login</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="ds-footer-heading">Account &amp; Support</h4>
          <ul className="ds-footer-links">
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/register">Create Player Account</Link></li>
            <li><Link to="/player/bookings">My Bookings</Link></li>
            <li><Link to="/owner/support">Owner Support Desk</Link></li>
          </ul>
        </div>
      </div>

      <div className="ds-footer-bottom">
        <div className="container ds-footer-bottom-inner">
          <span>&copy; 2026 ArenaSlot Marketplace. All rights reserved.</span>
          <span>Built for Pakistan&apos;s Sports Community (PKR / PKT).</span>
        </div>
      </div>

      {/* Official DreamSports Green Striped Pitch Graphic at Bottom Edge */}
      <div className="ds-footer-pitch" aria-hidden="true">
        <img src={footerPitchImg} alt="" className="ds-footer-pitch-img" />
      </div>
    </footer>
  );
}
