import { getPaletteCardLayout, getQualitySizeScale } from './paletteCardLayout.js';
import { getReadableTextColor } from '../../utils/colorContrast.js';

// ============ Font Presets ============
const fontPresets = {
  poster: {
    title: '"Bebas Neue", "Noto Sans SC", sans-serif',
    body: '"Space Grotesk", "Noto Sans SC", sans-serif',
    sizeFactor: 1,
  },
  editorial: {
    title: '"Playfair Display", "Noto Serif SC", serif',
    body: '"DM Serif Display", "Noto Serif SC", serif',
    sizeFactor: 0.78,
  },
  brutal: {
    title: '"Anton", "Noto Sans SC", sans-serif',
    body: '"Share Tech Mono", monospace',
    sizeFactor: 0.82,
  },
  serifCn: {
    title: '"Noto Serif SC", serif',
    body: '"Noto Serif SC", serif',
    sizeFactor: 0.72,
  },
};

// ============ Helpers ============
function getTextLengthFactor(text) {
  const length = [...(text || '')].length;
  if (length > 34) return 0.42;
  if (length > 24) return 0.52;
  if (length > 16) return 0.64;
  if (length > 10) return 0.78;
  return 1;
}

function getAspectTextFactor(actualRatio) {
  if (actualRatio > 2.05 || actualRatio < 0.5) return 0.62;
  if (actualRatio > 1.68 || actualRatio < 0.75) return 0.76;
  return 1;
}

function getTitleLineHeight(titleSize) {
  if (titleSize < 18) return 1.16;
  if (titleSize < 30) return 1.1;
  if (titleSize < 52) return 1.04;
  return 0.98;
}

function getTypographyVars({
  titleFontSizePx,
  autoFitText,
  fontPreset,
  actualRatio,
  title,
  colorPaneWidth,
  colorPaneHeight,
}) {
  const fontConfig = fontPresets[fontPreset] || fontPresets.poster;
  const widthScale = colorPaneWidth / 430;
  const heightScale = colorPaneHeight / 340;
  const compactScale = Math.min(1, Math.max(0.16, Math.min(widthScale, heightScale)));
  const ratioFactor = autoFitText ? getAspectTextFactor(actualRatio) : 1;
  const lengthFactor = autoFitText ? getTextLengthFactor(title) : 1;
  const baseTitleSize = Number(titleFontSizePx) || 116;
  const titleSize = Math.round(
    Math.max(10, baseTitleSize * 0.72 * fontConfig.sizeFactor * ratioFactor * lengthFactor * compactScale)
  );
  const subtitleSize = Math.round(Math.max(7, titleSize * 0.24));
  const metaSize = Math.round(Math.max(6, titleSize * 0.105));
  const kickerSize = Math.round(Math.max(6, titleSize * 0.12));
  const panelPadding = Math.round(
    Math.max(8, Math.min(28, 24 * ratioFactor * compactScale))
  );
  const titleLineHeight = getTitleLineHeight(titleSize);

  return {
    fontConfig,
    titleSize,
    subtitleSize,
    metaSize,
    kickerSize,
    panelPadding,
    titleLineHeight,
  };
}

function getPaneDimensions({ frameWidth, actualRatio, isVerticalLayout }) {
  const frameHeight = frameWidth / actualRatio;

  return {
    colorPaneWidth: isVerticalLayout ? frameWidth : frameWidth / 2,
    colorPaneHeight: isVerticalLayout ? frameHeight / 2 : frameHeight,
  };
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function waitForFonts() {
  if (document.fonts && document.fonts.ready) {
    return document.fonts.ready;
  }
  return Promise.resolve();
}

function getCropValue(value, fallback = 50) {
  return Math.min(100, Math.max(0, Number(value) || fallback));
}

/**
 * Draw image with the same cover, position, and zoom behavior used by the DOM preview.
 */
function drawImageCover(ctx, img, x, y, width, height, {
  cropX = 50,
  cropY = 50,
  cropZoom = 1,
  isAutoAspect = false,
} = {}) {
  const imgW = img.naturalWidth;
  const imgH = img.naturalHeight;
  const zoom = isAutoAspect ? 1 : Math.max(1, Number(cropZoom) || 1);
  const scale = Math.max(width / imgW, height / imgH) * zoom;
  const renderedW = imgW * scale;
  const renderedH = imgH * scale;
  const offsetX = (width - renderedW) * (isAutoAspect ? 0.5 : getCropValue(cropX) / 100);
  const offsetY = (height - renderedH) * (isAutoAspect ? 0.5 : getCropValue(cropY) / 100);
  const sx = Math.max(0, -offsetX / scale);
  const sy = Math.max(0, -offsetY / scale);
  const sw = Math.min(imgW - sx, width / scale);
  const sh = Math.min(imgH - sy, height / scale);

  ctx.drawImage(img, sx, sy, sw, sh, x, y, width, height);
}

function getWrappedLines(ctx, text, maxWidth, maxLines) {
  const lines = [];
  let current = '';

  for (const char of [...text]) {
    const candidate = current + char;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = char.trimStart();

      if (lines.length === maxLines) break;
    } else {
      current = candidate;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  if (lines.length === maxLines && ctx.measureText(lines[maxLines - 1]).width > maxWidth) {
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}...`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[maxLines - 1] = `${last}...`;
  }

  return lines;
}

function fillWrappedCenteredText(ctx, text, x, centerY, maxWidth, maxHeight, fontSize, lineHeightFactor) {
  const lineHeight = fontSize * lineHeightFactor;
  const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));
  const lines = getWrappedLines(ctx, text, maxWidth, maxLines);
  const totalHeight = lines.length * lineHeight;
  const startY = centerY - totalHeight / 2 + lineHeight / 2;

  lines.forEach((line, index) => {
    ctx.fillText(line, x, startY + index * lineHeight);
  });
}

// ============ Main Export Function ============
export async function exportPaletteCardToCanvas({
  imageBlobUrl,
  imageDimensions,
  settings,
  extractedColors = [],
  quality,
  previewWidth = 0,
  previewHeight = 0,
}) {
  // 1. Wait for fonts to be ready
  await waitForFonts();

  // 2. Load the original image
  const img = await loadImage(imageBlobUrl);

  // 3. Calculate layout (use quality=1 to get base size, then scale ourselves)
  const layout = getPaletteCardLayout({
    imageDimensions,
    aspectPreset: settings.aspectPreset || 'auto',
    photoPosition: settings.photoPosition || 'auto',
    showFrameBorder: settings.showFrameBorder !== false,
    frameBorderWidth: settings.frameBorderWidth ?? 4,
    showDivider: settings.showDivider !== false,
    quality: 1,
  });

  const { layout: photoLayout, isVerticalLayout, isAutoAspect, actualAspect, baseSize } = layout;

  // 4. Calculate export dimensions based on quality
  const sizeScale = getQualitySizeScale(quality);
  const exportWidth = Math.round(baseSize.width * sizeScale);
  const exportHeight = Math.round(baseSize.height * sizeScale);

  // 5. Create canvas (【已修复】离屏导出直接使用目标物理像素，无需乘以 DPR)
  const canvas = document.createElement('canvas');
  canvas.width = exportWidth;
  canvas.height = exportHeight;
  const ctx = canvas.getContext('2d');

  // 【新增优化】开启高质量的图像平滑，防止图片和文字边缘锯齿
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 6. Extract colors
  const color = settings.paletteColor || extractedColors[0] || '#e3d74f';
  const readableTextColor =
    settings.cardTextColorMode === 'custom'
      ? settings.cardTextColor
      : getReadableTextColor(color);

  // 7. Border / divider settings
  const showFrameBorder = settings.showFrameBorder !== false;
  const frameBorderWidth = showFrameBorder ? Math.max(0, Number(settings.frameBorderWidth) || 0) : 0;
  const frameBorderColor = settings.frameBorderColor || '#000000';
  const showDivider = settings.showDivider !== false;
  const dividerWidth = showDivider ? frameBorderWidth : 0;

  // 8. Typography — use preview width so proportions match the DOM preview,
  // then scale up to export resolution
  const actualRatio = actualAspect.width / actualAspect.height;
  const effectiveRefWidth = previewWidth > 0 ? previewWidth : exportWidth;
  const referencePane = getPaneDimensions({
    frameWidth: effectiveRefWidth,
    actualRatio,
    isVerticalLayout,
  });
  const typographyRaw = getTypographyVars({
    titleFontSizePx: settings.titleFontSizePx || 116,
    autoFitText: settings.autoFitText !== false,
    fontPreset: settings.fontPreset || 'poster',
    actualRatio,
    title: settings.cardTitle || '',
    colorPaneWidth: referencePane.colorPaneWidth,
    colorPaneHeight: referencePane.colorPaneHeight,
  });

  // Scale typography from preview resolution to export resolution
  const typoScale = previewWidth > 0 ? exportWidth / previewWidth : 1;
  const typography = {
    fontConfig: typographyRaw.fontConfig,
    titleSize: typographyRaw.titleSize * typoScale,
    subtitleSize: typographyRaw.subtitleSize * typoScale,
    metaSize: typographyRaw.metaSize * typoScale,
    kickerSize: typographyRaw.kickerSize * typoScale,
    panelPadding: typographyRaw.panelPadding * typoScale,
    titleLineHeight: typographyRaw.titleLineHeight,
  };

  // ============ Draw ============

  // Step A: Draw frame border (entire background)
  ctx.fillStyle = frameBorderColor;
  ctx.fillRect(0, 0, exportWidth, exportHeight);

  // Step B: Calculate inner content area (minus border)
  const innerX = frameBorderWidth;
  const innerY = frameBorderWidth;
  const innerW = exportWidth - frameBorderWidth * 2;
  const innerH = exportHeight - frameBorderWidth * 2;

  // Step C: Calculate photo pane and color pane
  let photoX, photoY, photoW, photoH;
  let colorX, colorY, colorW, colorH;

  if (isVerticalLayout) {
    const paneH = (innerH - dividerWidth) / 2;
    photoW = innerW;
    photoH = paneH;
    colorW = innerW;
    colorH = paneH;

    if (photoLayout === 'bottom') {
      // photo below, color above
      photoX = innerX;
      photoY = innerY + colorH + dividerWidth;
      colorX = innerX;
      colorY = innerY;
    } else {
      // photo above, color below (default)
      photoX = innerX;
      photoY = innerY;
      colorX = innerX;
      colorY = innerY + photoH + dividerWidth;
    }
  } else {
    const paneW = (innerW - dividerWidth) / 2;
    photoW = paneW;
    photoH = innerH;
    colorW = paneW;
    colorH = innerH;

    if (photoLayout === 'right') {
      // photo right, color left
      photoX = innerX + colorW + dividerWidth;
      photoY = innerY;
      colorX = innerX;
      colorY = innerY;
    } else {
      // photo left, color right (default)
      photoX = innerX;
      photoY = innerY;
      colorX = innerX + photoW + dividerWidth;
      colorY = innerY;
    }
  }

  // Step D: Draw photo area (black background + image)
  ctx.fillStyle = '#000000';
  ctx.fillRect(photoX, photoY, photoW, photoH);
  drawImageCover(ctx, img, photoX, photoY, photoW, photoH, {
    cropX: settings.cropX ?? 50,
    cropY: settings.cropY ?? 50,
    cropZoom: settings.cropZoom ?? 1,
    isAutoAspect,
  });

  // Step E: Draw color pane background
  ctx.fillStyle = color;
  ctx.fillRect(colorX, colorY, colorW, colorH);

  // Step F: Draw text on color pane
  const padding = typography.panelPadding;
  const maxTextWidth = colorW - padding * 2;

  ctx.fillStyle = readableTextColor;

  // --- Kicker (top-left) ---
  ctx.textAlign = 'left';
  ctx.font = `700 ${typography.kickerSize}px ${typography.fontConfig.body}`;
  ctx.textBaseline = 'top';
  ctx.fillText(color.toUpperCase(), colorX + padding, colorY + padding);

  // --- Center text ---
  const titleText = settings.cardTitle || '';
  if (titleText) {
    ctx.textAlign = 'center';
    ctx.font = `800 ${typography.titleSize}px ${typography.fontConfig.title}`;
    ctx.textBaseline = 'middle';
    fillWrappedCenteredText(
      ctx,
      titleText,
      colorX + colorW / 2,
      colorY + colorH / 2,
      maxTextWidth,
      colorH - padding * 2 - typography.kickerSize * 1.6,
      typography.titleSize,
      typography.titleLineHeight
    );
  }

  return canvas;
}
