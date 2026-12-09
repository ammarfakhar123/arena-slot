import arenaslotLogo from '../assets/logos/arenaslot-logo.png';
import blogMatch from '../assets/images/blog-match.jpg';
import blogTurf from '../assets/images/blog-turf.jpg';
import completeBg from '../assets/images/complete-bg.jpg';
import heroStadiumBg from '../assets/images/hero-stadium-bg.jpg';
import sportBadminton from '../assets/images/sport-badminton.jpg';
import sportCricket from '../assets/images/sport-cricket.jpg';
import sportFootball from '../assets/images/sport-football.jpg';
import sportFutsal from '../assets/images/sport-futsal.jpg';
import sportPadel from '../assets/images/sport-padel.jpg';

// Single source of truth: maps legacy DB paths (/assets/images/... & /arenaslot-logo.png)
// to bundled images inside src/assets/ so no duplicate images are needed in public/
const ASSET_MAP = {
  '/arenaslot-logo.png': arenaslotLogo,
  '/assets/images/blog-match.jpg': blogMatch,
  '/assets/images/blog-turf.jpg': blogTurf,
  '/assets/images/complete-bg.jpg': completeBg,
  '/assets/images/hero-stadium-bg.jpg': heroStadiumBg,
  '/assets/images/sport-badminton.jpg': sportBadminton,
  '/assets/images/sport-cricket.jpg': sportCricket,
  '/assets/images/sport-football.jpg': sportFootball,
  '/assets/images/sport-futsal.jpg': sportFutsal,
  '/assets/images/sport-padel.jpg': sportPadel,
};

export function resolveLocalAssetString(value) {
  if (typeof value !== 'string') return value;
  return ASSET_MAP[value] || value;
}

// Recursively convert any seeded asset URL inside API JSON payloads into bundled src/assets URLs
export function resolveResponseAssets(data) {
  if (typeof data === 'string') {
    return resolveLocalAssetString(data);
  }
  if (Array.isArray(data)) {
    for (let i = 0; i < data.length; i += 1) {
      data[i] = resolveResponseAssets(data[i]);
    }
    return data;
  }
  if (data && typeof data === 'object') {
    const keys = Object.keys(data);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      data[k] = resolveResponseAssets(data[k]);
    }
  }
  return data;
}
