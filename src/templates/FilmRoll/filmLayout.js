import { fittedLabel } from '../../components/print/renderPrint.js';

const formats = {
  135: {
    cell: 1260,
    height: 1120,
    scale: 0.69,
    lead: 1220,
    start: 760,
    tail: 850,
    can: 1008,
    aperture: [90, 200, 1080, 720],
  },
  120: {
    cell: 1240,
    height: 1440,
    scale: 0.7,
    lead: 1420,
    start: 860,
    tail: 720,
    can: 1250,
    aperture: [80, 180, 1080, 1080],
  },
};

export function filmMetrics(total, settings) {
  const fmt = formats[settings.filmFormat] || formats['135'];
  const grid = settings.layout === 'grid';
  const rows = grid ? Math.max(1, Math.ceil(total / 6)) : 1;
  const counts = Array.from(
    { length: rows },
    (_, i) => Math.floor(total / rows) + Number(i < total % rows)
  );
  const band = fmt.height * fmt.scale;
  const pad = grid ? Math.max(60, (fmt.can - band) / 2 + 40) : (fmt.height - band) / 2;
  const fullWidth = Math.floor((fmt.lead + counts[0] * fmt.cell + fmt.tail) * fmt.scale);
  const height = grid ? Math.floor(pad * 2 + rows * band + (rows - 1) * 90) : fmt.height;
  const [rw, rh] = settings.sliceRatio.split(':').map(Number);
  const width = settings.layout === 'slices' ? Math.round((height * rw) / rh) : fullWidth;
  return { fmt, counts, band, pad, height, width, pages: Math.ceil(fullWidth / width) };
}

export function filmScene(photos, settings, page = settings.sliceIndex, preview = false) {
  const { fmt, counts, band, pad, width, height, pages } = filmMetrics(photos.length, settings);
  const offset = Math.min(Math.max(0, page || 0), pages - 1) * width;
  const items = [];
  const factor = fmt.scale;
  const label = (str, x, y, w, h, size, color = '#efbd33') =>
    fittedLabel(str, x, y, w, h, size, color);
  let first = 0;
  for (const [row, count] of counts.entries()) {
    const y = pad + row * (band + 90);
    const lead = fmt.lead * factor - offset;
    const cell = fmt.cell * factor;
    const end = lead + count * cell;
    const start = fmt.start * factor - offset;
    if (start < width && lead > 0)
      items.push({ x: start, y, w: lead - start + 1, h: band, color: '#14130f' });
    const low = Math.max(0, Math.floor(-lead / cell));
    const high = Math.min(count, Math.ceil((width - lead) / cell));
    for (let i = low; i < high; i++) {
      const x = lead + i * cell;
      const photo = photos[first + i];
      const source = preview ? photo.thumbnail || (first + i === 0 && photo.url) : photo.url;
      const n = Number(settings.startNumber || 1) + first + i;
      const [ax, ay, aw, ah] = fmt.aperture;
      const square = settings.filmFormat === '120';
      items.push(
        { src: '/studio/film-' + settings.filmFormat + '.png', x, y, w: cell, h: band },
        {
          src: source,
          color: '#292821',
          fit: 'cover',
          x: x + ax * factor,
          y: y + ay * factor,
          w: aw * factor,
          h: ah * factor,
        },
        label(
          String(n).padStart(2, '0'),
          x + 38 * factor,
          y + (square ? 50 : 110) * factor,
          130 * factor,
          58 * factor,
          43 * factor
        ),
        label(
          settings.edgeText,
          x + 210 * factor,
          y + (square ? 50 : 110) * factor,
          820 * factor,
          58 * factor,
          39 * factor
        ),
        label(
          n + 'A',
          x + cell * 0.82,
          y + (square ? 1300 : 948) * factor,
          cell * 0.14,
          60 * factor,
          38 * factor
        )
      );
    }
    if (row === counts.length - 1 && end <= width && end + fmt.tail * factor > 0)
      items.push({
        src: '/studio/tail-' + settings.filmFormat + '.png',
        x: end - 0.5,
        y,
        w: fmt.tail * factor,
        h: band,
      });
    first += count;
  }
  const cw = (fmt.can * 1127) / 1395,
    cx = 16 - offset,
    cy = pad + (band - fmt.can) / 2;
  if (cx < width && cx + cw > 0) {
    items.push({ src: '/studio/canister.png', x: cx, y: cy, w: cw, h: fmt.can });
    const tw = fmt.can * 0.39,
      th = fmt.can * 0.08;
    items.push({
      ...label(
        settings.canisterLabel,
        cx + cw * 0.5 - tw / 2,
        cy + fmt.can * 0.57 - th / 2,
        tw,
        th,
        fmt.can * 0.065,
        '#db7040'
      ),
      rotate: -90,
    });
  }
  return { width, height, items };
}
