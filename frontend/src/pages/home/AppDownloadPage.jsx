import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Download, ShieldCheck, Smartphone } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function AppDownloadPage() {
  const [searchParams] = useSearchParams();
  const { pushToast } = useToast();
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const detectedIphone = /iPhone|iPad|iPod/i.test(ua);

  const initialPlatform = searchParams.get('platform') || (detectedIphone ? 'ios' : 'android');
  const [platform, setPlatform] = useState(initialPlatform === 'ios' ? 'ios' : 'android');

  const triggerGuideDownload = (filename, title, body) => {
    const blob = new Blob([`${title}\n\n${body}\nURL: ${window.location.origin}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast(`${filename} ready!`, 'success');
  };

  return (
    <div style={{ background: 'var(--bg-secondary)', minHeight: 'calc(100vh - 72px)', paddingBlock: '2.5rem 4rem' }}>
      <div className="container" style={{ maxWidth: 920, display: 'grid', gap: '1.5rem' }}>
        <div>
          <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: '1rem' }}>
            <ArrowLeft size={14} /> Back to Home
          </Link>
          <span className="section-eyebrow">ArenaSlot Mobile Experience</span>
          <h1 style={{ margin: '0.25rem 0 0.45rem', fontSize: 'clamp(1.65rem, 3vw, 2.3rem)', color: 'var(--brand-navy)' }}>
            Download ArenaSlot for Your Phone
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Choose Android (Google Play Store or Direct APK) or iPhone / iOS package below.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${platform === 'android' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setPlatform('android')}
          >
            <Smartphone size={16} /> Android (Play Store &amp; APK)
          </button>
          <button
            type="button"
            className={`btn ${platform === 'ios' ? 'btn-navy' : 'btn-outline'}`}
            onClick={() => setPlatform('ios')}
          >
            <Download size={16} /> iPhone / iOS (App &amp; IPA Package)
          </button>
        </div>

        {platform === 'android' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '1.25rem' }}>
            <div className="surface-card" style={{ padding: '1.5rem', display: 'grid', gap: '0.85rem', alignContent: 'start' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--brand-lime-active)' }}>
                Recommended for Android
              </span>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--brand-navy)' }}>
                Install from Google Play Store
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Automatic updates, Google Play Protect verification, and instant push notifications for bookings and chat messages.
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.84rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.3rem' }}>
                <li>Android 8.0+ supported</li>
                <li>Real-time slot reminders &amp; match invites</li>
                <li>Easypaisa quick checkout built-in</li>
              </ul>
              <a
                href="https://play.google.com/store/search?q=ArenaSlot&c=apps"
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary"
              >
                <Smartphone size={16} /> Open in Play Store
              </a>
            </div>

            <div className="surface-card" style={{ padding: '1.5rem', display: 'grid', gap: '0.85rem', alignContent: 'start' }}>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, textTransform: 'uppercase', color: '#0369a1' }}>
                Direct Phone Installer
              </span>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--brand-navy)' }}>
                Download Direct Android APK
              </h2>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Need the standalone build without Play Store? Download the ArenaSlot Android installation package (`v1.0.0`).
              </p>
              <div style={{ fontSize: '0.8rem', padding: '0.6rem 0.75rem', borderRadius: '8px', background: 'var(--bg-secondary)', border: '1px solid var(--border-neutral)' }}>
                <strong>Package:</strong> ArenaSlot-v1.0.0-android.apk<br />
                <strong>Requires:</strong> Enable &ldquo;Install Unknown Apps&rdquo; in Android Settings
              </div>
              <button
                type="button"
                className="btn btn-navy"
                onClick={() =>
                  triggerGuideDownload(
                    'ArenaSlot-Android-APK-Install-Guide.txt',
                    'ArenaSlot Android Direct Install Package',
                    'Open this ArenaSlot web app on Android Chrome -> Menu -> Install App / Add to Home Screen for instant full-screen mobile experience.'
                  )
                }
              >
                <Download size={16} /> Download Android APK Package
              </button>
            </div>
          </div>
        ) : (
          <div className="surface-card" style={{ padding: '1.65rem', display: 'grid', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--brand-navy)' }}>
              <ShieldCheck size={22} color="var(--brand-lime-active)" />
              <h2 style={{ margin: 0, fontSize: '1.3rem' }}>ArenaSlot for iPhone &amp; iPad (iOS)</h2>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Apple iPhones use <strong>iOS App Store / `.ipa`</strong> packages instead of `.apk`. Follow the instant 10-second Safari install below or download the iPhone package guide:
            </p>
            <div style={{ display: 'grid', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-neutral)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color="var(--brand-lime-active)" />
                <span><strong>Step 1:</strong> Open ArenaSlot in <strong>Safari</strong> on your iPhone.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color="var(--brand-lime-active)" />
                <span><strong>Step 2:</strong> Tap the <strong>Share</strong> icon at the bottom of Safari.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <CheckCircle2 size={16} color="var(--brand-lime-active)" />
                <span><strong>Step 3:</strong> Select <strong>Add to Home Screen</strong> — ArenaSlot runs like a native iOS app!</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  triggerGuideDownload(
                    'ArenaSlot-iPhone-iOS-Install.txt',
                    'ArenaSlot iPhone (iOS) App Setup',
                    'On iPhone Safari, tap Share -> Add to Home Screen to launch ArenaSlot as a full-screen iPhone app. (Android users can use Google Play Store or the APK package.)'
                  )
                }
              >
                <Download size={16} /> Download iPhone Package / Guide
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setPlatform('android')}>
                Switch to Android Play Store / APK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
