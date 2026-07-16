import {
  getContainedImageRect,
  getScaledDecoration,
  getSocialCanvasLayout,
} from './socialCanvasLayout.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    image.src = src;
  });
}

function roundedRectPath(ctx, x, y, width, height, radius) {
  const r = Math.min(Math.max(0, radius), width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function exportSocialCanvasToCanvas({
  imageBlobUrl,
  settings,
  quality,
}) {
  const image = await loadImage(imageBlobUrl);
  const sourceDimensions = {
    width: image.naturalWidth,
    height: image.naturalHeight,
  };
  const layout = getSocialCanvasLayout({
    imageDimensions: sourceDimensions,
    aspectPreset: settings.aspectPreset || '3:4',
    quality,
  });
  const { exportSize } = layout;
  const canvas = document.createElement('canvas');
  canvas.width = exportSize.width;
  canvas.height = exportSize.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = settings.canvasColor || '#ffffff';
  ctx.fillRect(0, 0, exportSize.width, exportSize.height);

  const imageRect = getContainedImageRect({
    canvasWidth: exportSize.width,
    canvasHeight: exportSize.height,
    imageDimensions: sourceDimensions,
    imageScale: settings.imageScale ?? 100,
    imageAlignX: settings.imageAlignX || 'center',
    imageAlignY: settings.imageAlignY || 'center',
  });
  const radius = getScaledDecoration(settings.imageRadiusPx ?? 0, exportSize.width);

  ctx.save();
  roundedRectPath(
    ctx,
    imageRect.x,
    imageRect.y,
    imageRect.width,
    imageRect.height,
    radius
  );
  ctx.clip();
  ctx.drawImage(
    image,
    0,
    0,
    image.naturalWidth,
    image.naturalHeight,
    imageRect.x,
    imageRect.y,
    imageRect.width,
    imageRect.height
  );
  ctx.restore();

  const borderWidth = getScaledDecoration(
    settings.imageBorderWidthPx ?? 0,
    exportSize.width
  );

  if (borderWidth > 0) {
    const inset = borderWidth / 2;
    ctx.save();
    ctx.strokeStyle = settings.imageBorderColor || '#000000';
    ctx.lineWidth = borderWidth;
    roundedRectPath(
      ctx,
      imageRect.x + inset,
      imageRect.y + inset,
      Math.max(0, imageRect.width - borderWidth),
      Math.max(0, imageRect.height - borderWidth),
      Math.max(0, radius - inset)
    );
    ctx.stroke();
    ctx.restore();
  }

  return canvas;
}
