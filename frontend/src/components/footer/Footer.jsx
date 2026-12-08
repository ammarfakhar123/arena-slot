import FooterBrand from './FooterBrand';
import FooterColumns from './FooterColumns';
import FooterBottom from './FooterBottom';

export default function Footer() {
  return (
    <footer className="ds-footer">
      <div className="container ds-footer-grid">
        <FooterBrand />
        <FooterColumns />
      </div>
      <FooterBottom />
    </footer>
  );
}
