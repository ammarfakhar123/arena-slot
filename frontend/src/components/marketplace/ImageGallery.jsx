import { useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import sportFutsalImg from '../../assets/images/sport-futsal.jpg';
import sportCricketImg from '../../assets/images/sport-cricket.jpg';
import sportPadelImg from '../../assets/images/sport-padel.jpg';
import sportBadmintonImg from '../../assets/images/sport-badminton.jpg';
import sportFootballImg from '../../assets/images/sport-football.jpg';

const FALLBACK_THUMBS = [
  sportFutsalImg,
  sportCricketImg,
  sportPadelImg,
  sportBadmintonImg,
  sportFootballImg,
];

export default function ImageGallery({ images = [], groundName }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const normalized =
    images.length > 0
      ? images.map((img) => ({
          url: img.resolved_url || img.image_url,
          caption: img.caption || groundName,
          isDemo: Boolean(img.is_demo_asset),
        }))
      : FALLBACK_THUMBS.slice(0, 5).map((url, idx) => ({
          url,
          caption: `${groundName} photo ${idx + 1}`,
          isDemo: true,
        }));

  // Ensure a 5-tile strip like DreamSports Venue Details when fewer than 5 images exist
  const stripTiles =
    normalized.length >= 5
      ? normalized.slice(0, 5)
      : [
          ...normalized,
          ...FALLBACK_THUMBS.slice(0, 5 - normalized.length).map((url, idx) => ({
            url,
            caption: `${groundName} view ${idx + 1}`,
            isDemo: true,
          })),
        ];

  const handlePrev = () => setActiveIdx((prev) => (prev - 1 + stripTiles.length) % stripTiles.length);
  const handleNext = () => setActiveIdx((prev) => (prev + 1) % stripTiles.length);

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      {/* DreamSports 5-Tile Horizontal Gallery Strip */}
      <div style={{ position: 'relative' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
            gap: '0.5rem',
            borderRadius: '14px',
            overflow: 'hidden',
          }}
        >
          {stripTiles.map((tile, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                style={{
                  position: 'relative',
                  aspectRatio: '4 / 3',
                  padding: 0,
                  border: isActive ? '2.5px solid var(--brand-lime)' : 'none',
                  borderRadius: isActive ? '10px' : 0,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  background: 'var(--brand-navy)',
                }}
                aria-label={`View photo ${idx + 1} of ${groundName}`}
              >
                <img
                  src={tile.url}
                  alt={tile.caption}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_THUMBS[idx % FALLBACK_THUMBS.length];
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: isActive ? 'none' : 'brightness(0.88)',
                    transition: 'transform 200ms ease, filter 200ms ease',
                  }}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous photo"
          style={{
            position: 'absolute',
            left: '0.65rem',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1px solid var(--border-neutral)',
            background: 'rgba(255, 255, 255, 0.94)',
            color: 'var(--brand-navy)',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next photo"
          style={{
            position: 'absolute',
            right: '0.65rem',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '1px solid var(--border-neutral)',
            background: 'rgba(255, 255, 255, 0.94)',
            color: 'var(--brand-navy)',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <ChevronRight size={18} />
        </button>

        <span
          style={{
            position: 'absolute',
            right: '0.85rem',
            bottom: '0.75rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.35rem 0.75rem',
            borderRadius: '8px',
            background: 'rgba(255, 255, 255, 0.95)',
            color: 'var(--brand-navy)',
            fontSize: '0.78rem',
            fontWeight: 700,
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <Images size={14} />
          {activeIdx + 1} / {stripTiles.length} Photos
        </span>
      </div>
    </div>
  );
}
