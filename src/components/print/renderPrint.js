import { loadImageFromUrl } from '../../utils/imageUtils.js';
import { getQualitySizeScale } from '../../templates/PaletteCard/paletteCardLayout.js';

export async function renderPrint(scene, quality) {
  const { width, height, items } = scene;
  const scale =
    Math.min(1, 14000 / Math.max(width, height), Math.sqrt(32000000 / (width * height))) *
    getQualitySizeScale(quality);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(width * scale));
  canvas.height = Math.max(1, Math.floor(height * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / width, canvas.height / height);
  ctx.imageSmoothingQuality = 'high';
  if (scene.background) {
    ctx.fillStyle = scene.background;
    ctx.fillRect(0, 0, width, height);
  }
  // Cache only reusable template artwork. Photos are decoded one at a time.
  const assets = new Map();
  for (const item of items) {
    const { x, y, w, h } = item;
    if (item.src) {
      const img = assets.get(item.src) || (await loadImageFromUrl(item.src, 20000));
      if (item.src.startsWith('/studio/')) assets.set(item.src, img);
      if (item.crop) {
        const c = item.crop;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(((item.rotate || 0) * Math.PI) / 180);
        ctx.drawImage(
          img,
          c.x * img.naturalWidth,
          c.y * img.naturalHeight,
          c.w * img.naturalWidth,
          c.h * img.naturalHeight,
          -w / 2,
          -h / 2,
          w,
          h
        );
        ctx.restore();
      } else if (item.fit === 'cover') {
        const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const sw = w / ratio,
          sh = h / ratio;
        ctx.drawImage(
          img,
          (img.naturalWidth - sw) / 2,
          (img.naturalHeight - sh) / 2,
          sw,
          sh,
          x,
          y,
          w,
          h
        );
      } else ctx.drawImage(img, x, y, w, h);
    } else if (item.block) {
      const b = item.block;
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(((item.rotate || 0) * Math.PI) / 180);
      ctx.scale(w / b.w, h / b.h);
      ctx.translate(-b.w / 2, -b.h / 2);
      ctx.fillStyle = b.color;
      ctx.font = '400 ' + b.fontSize + 'px ' + b.font;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = b.align;
      const left = b.align === 'left' ? b.padding : b.align === 'right' ? b.w - b.padding : b.w / 2;
      b.lines.forEach((line, i) =>
        ctx.fillText(line, left, b.padding + b.baseline + i * b.lineHeight)
      );
      ctx.restore();
    } else if (item.text != null) {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      if (item.rotate) ctx.rotate((item.rotate * Math.PI) / 180);
      ctx.fillStyle = item.color;
      ctx.font = (item.weight || 600) + ' ' + item.size + 'px ' + (item.font || 'monospace');
      ctx.textBaseline = 'middle';
      ctx.textAlign = item.align === 'start' ? 'left' : 'center';
      ctx.fillText(item.text, item.align === 'start' ? -w / 2 : 0, 0);
      ctx.restore();
    } else {
      ctx.fillStyle = item.color;
      ctx.fillRect(x, y, w, h);
    }
  }
  return canvas;
}

let measureContext;

export function fittedLabel(text, x, y, w, h, size, color, extra = {}) {
  const font = extra.font || 'monospace';
  measureContext ??= document.createElement('canvas').getContext('2d');
  const ctx = measureContext;
  ctx.font = (extra.weight || 600) + ' ' + size + 'px ' + font;
  const measured = ctx.measureText(text).width;
  return { text, x, y, w, h, size: measured > w ? (size * w) / measured : size, color, ...extra };
}
