import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import logoDarkImg from '../../assets/logos/arenaslot-logo-dark.png';

export default function FooterBrand() {
  return (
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
  );
}
