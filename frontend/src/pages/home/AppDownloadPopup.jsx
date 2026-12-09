import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Smartphone, X } from 'lucide-react';

export default function AppDownloadPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('arenaslot_app_popup_closed');
    if (dismissed) return undefined;
    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem('arenaslot_app_popup_closed', '1');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Download ArenaSlot Phone App"
      style={{
        position: 'fixed',
        left: 20,
        bottom: 20,
        zIndex: 950,
        width: 'min(340px, calc(100vw - 40px))',
        background: '#010120',
        color: '#ffffff',
        borderRadius: '16px',
        padding: '1rem 1.15rem',
        boxShadow: '0 18px 42px rgba(1, 1, 32, 0.38)',
        border: '1px solid rgba(155, 224, 15, 0.45)',
        display: 'grid',
        gap: '0.7rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              background: 'var(--brand-lime)',
              color: '#010120',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            <Smartphone size={20} />
          </span>
          <div>
            <strong style={{ display: 'block', fontSize: '0.96rem', color: '#ffffff' }}>
              Get ArenaSlot App
            </strong>
            <span style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
              Google Play · Direct APK · iPhone iOS
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close app download popup"
          style={{
            border: 'none',
            background: 'rgba(255,255,255,0.12)',
            color: '#ffffff',
            borderRadius: '8px',
            width: 28,
            height: 28,
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={15} />
        </button>
      </div>

      <p style={{ margin: 0, fontSize: '0.82rem', color: '#cbd5e1', lineHeight: 1.45 }}>
        Install ArenaSlot on Android or iPhone for instant pitch alerts, reels, and slot bookings.
      </p>

      <Link
        to="/download"
        onClick={dismiss}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          background: 'var(--brand-lime)',
          color: '#010120',
          padding: '0.65rem 1rem',
          borderRadius: '10px',
          fontWeight: 800,
          fontSize: '0.88rem',
          textDecoration: 'none',
        }}
      >
        <Download size={16} />
        Download for Phone
      </Link>
    </div>
  );
}
