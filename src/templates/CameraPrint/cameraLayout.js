import { exposureLabels } from '../../utils/exifReader.js';
import { getReadableTextColor } from '../../utils/colorContrast.js';
import { fittedLabel } from '../../components/print/renderPrint.js';

export const shells = [
  {
    id: 'fuji',
    name: 'Fujifilm X-T2',
    brand: 'fujifilm',
    url: '/studio/fuji-xt2.png',
    ratio: 340 / 237,
    screen: [7, 48, 58, 45],
  },
  {
    id: 'sony',
    name: 'Sony α7 III',
    brand: 'sony',
    url: '/studio/sony-a7iii.png',
    ratio: 308 / 221,
    screen: [9, 54, 53, 42],
  },
  {
    id: 'leica-m11',
    name: 'Leica M11',
    brand: 'leica',
    url: '/studio/leica-m11.svg',
    ratio: 760 / 470,
    screen: [12, 24, 62, 62],
  },
];

export function matchesCameraBrand(shell, make = '') {
  const brand = shell.brand.trim().toLowerCase();
  return Boolean(brand && make.trim().toLowerCase().includes(brand));
}

export function resolveShell(settings, metadata) {
  const custom = settings.customShell;
  const options = custom ? [custom, ...shells] : shells;
  if (settings.shellId !== 'auto') return options.find(s => s.id === settings.shellId) || shells[0];
  return options.find(shell => matchesCameraBrand(shell, metadata.make)) || shells[0];
}

export function cameraScene(photo, settings) {
  const meta = { ...photo?.exif, ...photo?.edits };
  const shell = resolveShell(settings, meta);
  const ratio = photo?.dimensions ? photo.dimensions.width / photo.dimensions.height : 1.5;
  const width = Math.min(5000, photo?.dimensions?.width || 1500),
    unit = width / 1000;
  const margin = 44,
    imageW = 1000 - margin * 2,
    imageH = imageW / ratio;
  const cameraH = Math.min(326, 670 / shell.ratio),
    cameraW = cameraH * shell.ratio;
  const cx = (1000 - cameraW) / 2,
    cy = 37;
  const imageY = cameraH + 75;
  const name = [meta.make, meta.model].filter(Boolean).join('  ');
  const exposure = exposureLabels(meta).join('   ·   ');
  const footer = name || exposure ? 116 : margin;
  const ink = getReadableTextColor(settings.paperColor);
  const [sx, sy, sw, sh] = shell.screen;
  const items = [
    { src: shell.url, x: cx, y: cy, w: cameraW, h: cameraH },
    {
      src: photo.url,
      x: cx + (cameraW * sx) / 100,
      y: cy + (cameraH * sy) / 100,
      w: (cameraW * sw) / 100,
      h: (cameraH * sh) / 100,
      fit: 'cover',
    },
    { src: photo.url, x: margin, y: imageY, w: imageW, h: imageH },
  ];
  if (name)
    items.push(
      fittedLabel(name, margin, imageY + imageH + 12, imageW, 40, 32, ink, {
        align: 'start',
        font: 'Georgia, serif',
      })
    );
  if (exposure)
    items.push(
      fittedLabel(exposure, margin, imageY + imageH + (name ? 58 : 25), imageW, 34, 25, ink, {
        align: 'start',
      })
    );
  return {
    width,
    height: (imageY + imageH + footer) * unit,
    background: settings.paperColor,
    items: items.map(item => ({
      ...item,
      x: item.x * unit,
      y: item.y * unit,
      w: item.w * unit,
      h: item.h * unit,
      size: item.size && item.size * unit,
    })),
  };
}
