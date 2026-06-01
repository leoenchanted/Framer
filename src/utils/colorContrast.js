function normalizeHex(hex) {
  if (!hex || typeof hex !== 'string') return '#000000';
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return `#${clean.split('').map((char) => char + char).join('')}`;
  }
  return `#${clean.padEnd(6, '0').slice(0, 6)}`;
}

export function getReadableTextColor(hex) {
  const normalized = normalizeHex(hex);
  const r = parseInt(normalized.slice(1, 3), 16);
  const g = parseInt(normalized.slice(3, 5), 16);
  const b = parseInt(normalized.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.58 ? '#000000' : '#ffffff';
}
