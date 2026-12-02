export function plural(n, [one, few, many]) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

export const pluralize = (n, forms) => `${n} ${plural(n, forms)}`;

export function formatDistance(ly) {
  if (ly >= 1e6) return `${(ly / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} млн св. лет`;
  return `${ly.toLocaleString('ru-RU')} св. лет`;
}

export const formatMagnitude = (m) => `${m.toFixed(1)}ᵐ`;

export const formatSize = (arcmin) => (arcmin >= 1 ? `${arcmin}′` : `${Math.round(arcmin * 60)}″`);

export function formatDate(value, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('ru-RU', opts);
}

export const todayIso = () => new Date().toISOString().slice(0, 10);

export function currentSeason(date = new Date()) {
  const m = date.getMonth();
  if (m === 11 || m <= 1) return 'winter';
  if (m <= 4) return 'spring';
  if (m <= 7) return 'summer';
  return 'autumn';
}

export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '★';
