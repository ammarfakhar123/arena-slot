export const THEME_OPTIONS = [
  { key: 'default', label: 'Default Light', swatch: '#89C601', bg: '#ffffff' },
  { key: 'dark', label: 'Dark Mode', swatch: '#0b1120', bg: '#131b2e' },
  { key: 'ocean', label: 'Midnight Ocean', swatch: '#38bdf8', bg: '#0f223d' },
  { key: 'turf', label: 'Emerald Turf', swatch: '#16a34a', bg: '#eefaf1' },
];

export function getSavedTheme() {
  return localStorage.getItem('arenaslot_theme') || 'default';
}

export function applyTheme(themeKey) {
  const key = THEME_OPTIONS.some((t) => t.key === themeKey) ? themeKey : 'default';
  if (key === 'default') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', key);
  }
  localStorage.setItem('arenaslot_theme', key);
  return key;
}
