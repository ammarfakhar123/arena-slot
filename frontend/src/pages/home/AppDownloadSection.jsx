import { Link } from 'react-router-dom';
import { ArrowRight, Download, Smartphone } from 'lucide-react';

export default function AppDownloadSection() {
  return (
    <section className="section-block" style={{ paddingTop: '1rem', paddingBottom: '4rem' }}>
      <div className="container">
        <div
          style={{
            background: 'linear-gradient(135deg, #010120 0%, #0d1b3e 65%, #192d5c 100%)',
            borderRadius: '22px',
            padding: '2.5rem 2.25rem',
            color: '#ffffff',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1.75rem',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid rgba(155, 224, 15, 0.25)',
          }}
        >
          <div style={{ maxWidth: 560, display: 'grid', gap: '0.65rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.78rem',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--brand-lime)',
              }}
            >
              <Smartphone size={15} /> ArenaSlot Mobile App
            </span>
            <h2 style={{ margin: 0, fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)', color: '#ffffff' }}>
              Book Grounds Faster on Android &amp; iPhone
            </h2>
            <p style={{ margin: 0, fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              Get instant slot alerts, live deals, pitch chats, and one-tap bookings straight from your phone.
              Install from Google Play Store or download the mobile app package directly for Android APK &amp; iPhone.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
            <Link
              to="/download?platform=android"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.7rem',
                background: 'var(--brand-lime)',
                color: '#010120',
                padding: '0.82rem 1.3rem',
                borderRadius: '12px',
                fontWeight: 800,
                fontSize: '0.92rem',
                textDecoration: 'none',
              }}
            >
              <Smartphone size={18} />
              <span>Install on Google Play</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/download?platform=ios"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.7rem',
                background: 'rgba(255, 255, 255, 0.12)',
                color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                padding: '0.82rem 1.3rem',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.92rem',
                textDecoration: 'none',
              }}
            >
              <Download size={18} color="var(--brand-lime)" />
              <span>Download APK / iPhone App</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
