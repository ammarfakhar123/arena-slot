import footerPitchImg from '../../assets/images/footer-pitch.png';

export default function FooterBottom() {
  return (
    <>
      <div className="ds-footer-bottom">
        <div className="container ds-footer-bottom-inner">
          <span>&copy; 2026 ArenaSlot Marketplace. All rights reserved.</span>
          <span>Built for Pakistan&apos;s Sports Community (PKR / PKT).</span>
        </div>
      </div>

      <div className="ds-footer-pitch" aria-hidden="true">
        <img src={footerPitchImg} alt="" className="ds-footer-pitch-img" />
      </div>
    </>
  );
}
