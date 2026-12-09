export function formatPKR(amount) {
  const num = Number(amount || 0);
  return `PKR ${num.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || '00'} ${period}`;
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-PK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDashboardRouteForRole(role) {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'ground_owner') return '/owner/dashboard';
  if (role === 'host') return '/host/dashboard';
  if (role === 'player') return '/player/bookings';
  return '/';
}

/** Clear saved JWT tokens and user info from localStorage on logout or session expiry. */
export function clearStoredSession() {
  localStorage.removeItem('arenaslot_access');
  localStorage.removeItem('arenaslot_refresh');
  localStorage.removeItem('arenaslot_user');
}

/**
 * Draw an image onto an offscreen canvas with zoom + pan offsets and export a PNG Blob.
 * Used by both Avatar cropper and Feed post image cropper so canvas math lives in one place.
 */
export async function cropImageToBlob(
  imageSrc,
  { width = 400, height = 400, zoom = 1, offsetX = 0, offsetY = 0, panRatio = 0.5 } = {}
) {
  const img = new Image();
  img.src = imageSrc;
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = reject;
  });

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Scale image so it covers the target box at zoom=1, then apply user zoom + pan offsets
  const scale = Math.max(width / img.width, height / img.height) * zoom;
  const drawW = img.width * scale;
  const drawH = img.height * scale;
  const dx = (width - drawW) / 2 + (offsetX / 100) * (width * panRatio);
  const dy = (height - drawH) / 2 + (offsetY / 100) * (height * panRatio);

  ctx.fillStyle = '#010120';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, dx, dy, drawW, drawH);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 0.92));
}

/** Pull the clearest human-readable error message from DRF / Axios error responses. */
export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data.message === 'string' && data.message !== 'Request validation failed.') {
    return data.message;
  }
  const errors = data.errors || data;
  if (typeof errors === 'object' && errors !== null) {
    const firstKey = Object.keys(errors)[0];
    if (firstKey) {
      const val = errors[firstKey];
      if (Array.isArray(val) && val.length > 0) return `${firstKey}: ${val[0]}`;
      if (typeof val === 'string') return val;
    }
  }
  return data.message || fallback;
}
