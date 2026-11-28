export default function SportsPreloader({ label = 'Loading ArenaSlot...' }) {
  return (
    <div className="as-sports-preloader" role="status" aria-live="polite" aria-label={label}>
      <div className="as-sports-loader-core">
        <div className="as-sports-orbit">
          <span className="as-orbit-shuttle" aria-hidden="true">🏸</span>
        </div>

        {/* Animated Spinning Football */}
        <div className="as-football-spin">
          <svg viewBox="0 0 100 100" width="76" height="76" aria-hidden="true">
            <defs>
              <radialGradient id="ballGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="68%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="46" fill="url(#ballGrad)" stroke="#010120" strokeWidth="3" />
            {/* Center Pentagon */}
            <polygon points="50,30 67,42 60,62 40,62 33,42" fill="#010120" />
            {/* Outer Pentagons & Seams */}
            <polygon points="50,4 61,16 50,23 39,16" fill="#010120" />
            <polygon points="94,38 82,48 77,36 86,24" fill="#010120" />
            <polygon points="80,84 68,78 72,66 86,70" fill="#010120" />
            <polygon points="20,84 14,70 28,66 32,78" fill="#010120" />
            <polygon points="6,38 14,24 23,36 18,48" fill="#010120" />
            <line x1="50" y1="30" x2="50" y2="23" stroke="#010120" strokeWidth="2.5" />
            <line x1="67" y1="42" x2="77" y2="36" stroke="#010120" strokeWidth="2.5" />
            <line x1="60" y1="62" x2="72" y2="66" stroke="#010120" strokeWidth="2.5" />
            <line x1="40" y1="62" x2="28" y2="66" stroke="#010120" strokeWidth="2.5" />
            <line x1="33" y1="42" x2="23" y2="36" stroke="#010120" strokeWidth="2.5" />
          </svg>
        </div>
      </div>
      <span className="as-sports-loader-text">{label}</span>
    </div>
  );
}
