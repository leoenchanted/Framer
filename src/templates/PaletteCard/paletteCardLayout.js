export const ASPECT_PRESETS = [
  { value: '4:3', width: 4, height: 3 },
  { value: '16:9', width: 16, height: 9 },
  { value: '20:9', width: 20, height: 9 },
  { value: '5:4', width: 5, height: 4 },
];

const DEFAULT_ASPECT = ASPECT_PRESETS[0];
const MIN_EXPORT_WIDTH = 900;
const MAX_EXPORT_LONG_EDGE = 6000;
const FALLBACK_IMAGE_SIZE = { width: 1200, height: 800 };

function greatestCommonDivisor(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));

  while (y) {
    const next = x % y;
    x = y;
    y = next;
  }

  return x || 1;
}

function getReducedLabel(width, height) {
  const divisor = greatestCommonDivisor(width, height);
  return `${Math.round(width / divisor)}:${Math.round(height / divisor)}`;
}

export function getFrameMetrics({
  showFrameBorder = true,
  frameBorderWidth = 0,
  showDivider = true,
} = {}) {
  const borderWidth = showFrameBorder === false ? 0 : Math.max(0, Number(frameBorderWidth) || 0);
  const dividerWidth = showDivider === false ? 0 : borderWidth;

  return { borderWidth, dividerWidth };
}

export function getImageOrientation(imageDimensions) {
  if (!imageDimensions?.width || !imageDimensions?.height) return 'landscape';
  return imageDimensions.width >= imageDimensions.height ? 'landscape' : 'portrait';
}

export function getQualitySizeScale(quality) {
  if (quality >= 1) return 1;
  if (quality >= 0.9) return 0.8;
  return 0.5;
}

export function pickAutoAspectPreset(imageDimensions) {
  if (!imageDimensions?.width || !imageDimensions?.height) return DEFAULT_ASPECT;

  const longSide = Math.max(imageDimensions.width, imageDimensions.height);
  const shortSide = Math.min(imageDimensions.width, imageDimensions.height);
  const imageRatio = longSide / shortSide;

  return ASPECT_PRESETS.reduce((best, candidate) => {
    const bestDistance = Math.abs(best.width / best.height - imageRatio);
    const candidateDistance = Math.abs(candidate.width / candidate.height - imageRatio);
    return candidateDistance < bestDistance ? candidate : best;
  }, DEFAULT_ASPECT);
}

export function resolveAspectPreset(aspectPreset, imageDimensions) {
  if (aspectPreset && aspectPreset !== 'auto') {
    return ASPECT_PRESETS.find((preset) => preset.value === aspectPreset) || DEFAULT_ASPECT;
  }

  return pickAutoAspectPreset(imageDimensions);
}

function getDefaultLayout({ imageDimensions, aspectPreset, photoPosition }) {
  if (photoPosition && photoPosition !== 'auto') return photoPosition;
  if (aspectPreset === 'auto') return 'left';
  return getImageOrientation(imageDimensions) === 'portrait' ? 'top' : 'left';
}

export function getPaletteCardLayout({
  imageDimensions,
  aspectPreset = 'auto',
  photoPosition = 'auto',
  quality = 1,
  showFrameBorder = true,
  frameBorderWidth = 0,
  showDivider = true,
} = {}) {
  const isAutoAspect = aspectPreset === 'auto';
  const imageSize = imageDimensions?.width && imageDimensions?.height
    ? imageDimensions
    : FALLBACK_IMAGE_SIZE;
  const orientation = getImageOrientation(imageDimensions);
  const { borderWidth, dividerWidth } = getFrameMetrics({
    showFrameBorder,
    frameBorderWidth,
    showDivider,
  });
  const selectedAspect = isAutoAspect
    ? { value: 'auto', width: imageSize.width, height: imageSize.height }
    : resolveAspectPreset(aspectPreset, imageDimensions);
  const layout = getDefaultLayout({ imageDimensions, aspectPreset, photoPosition });
  const isVerticalLayout = layout === 'top' || layout === 'bottom';
  const actualAspect =
    isAutoAspect
      ? getAutoAspect({ imageSize, isVerticalLayout, borderWidth, dividerWidth })
      : isVerticalLayout
      ? { width: selectedAspect.height, height: selectedAspect.width }
      : { width: selectedAspect.width, height: selectedAspect.height };
  const actualRatio = actualAspect.width / actualAspect.height;
  const baseSize = isAutoAspect
    ? getAutoBaseExportSize({ imageSize, isVerticalLayout, borderWidth, dividerWidth })
    : getPresetBaseExportSize({ imageDimensions, actualRatio });
  const sizeScale = getQualitySizeScale(quality);
  const exportSize = {
    width: Math.round(baseSize.width * sizeScale),
    height: Math.round(baseSize.height * sizeScale),
  };

  return {
    orientation,
    selectedAspect,
    actualAspect,
    actualRatio,
    actualAspectLabel: isAutoAspect
      ? `${imageSize.width}x${imageSize.height} + 色卡`
      : getReducedLabel(actualAspect.width, actualAspect.height),
    layout,
    isVerticalLayout,
    isAutoAspect,
    borderWidth,
    dividerWidth,
    baseSize,
    exportSize,
    sizeScale,
  };
}

function getAutoAspect({ imageSize, isVerticalLayout, borderWidth, dividerWidth }) {
  const size = getAutoBaseExportSize({ imageSize, isVerticalLayout, borderWidth, dividerWidth });
  return { width: size.width, height: size.height };
}

function getAutoBaseExportSize({ imageSize, isVerticalLayout, borderWidth, dividerWidth }) {
  const innerWidth = isVerticalLayout
    ? imageSize.width
    : imageSize.width * 2 + dividerWidth;
  const innerHeight = isVerticalLayout
    ? imageSize.height * 2 + dividerWidth
    : imageSize.height;

  return constrainSize(
    {
      width: Math.round(innerWidth + borderWidth * 2),
      height: Math.round(innerHeight + borderWidth * 2),
    },
    { minWidth: 0, maxLongEdge: 0 }
  );
}

function getPresetBaseExportSize({ imageDimensions, actualRatio }) {
  if (!imageDimensions?.width || !imageDimensions?.height) {
    return constrainSize({ width: 2400, height: Math.round(2400 / actualRatio) });
  }

  const imageWidth = imageDimensions.width;
  const imageHeight = imageDimensions.height;
  const width = Math.min(imageWidth * 2, imageHeight * actualRatio);
  return constrainSize({
    width: Math.round(width),
    height: Math.round(width / actualRatio),
  });
}

function constrainSize(size, { minWidth = MIN_EXPORT_WIDTH, maxLongEdge = MAX_EXPORT_LONG_EDGE } = {}) {
  const longEdge = Math.max(size.width, size.height);
  const minScale = minWidth && size.width < minWidth ? minWidth / size.width : 1;
  const maxScale = maxLongEdge && longEdge > maxLongEdge ? maxLongEdge / longEdge : 1;
  const scale = Math.min(minScale, maxScale);

  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
}

export function palettePreviewWidth(layout, bounds) {
  const ratio = layout.actualAspect.width / layout.actualAspect.height;
  return Math.max(1, Math.min(layout.orientation === 'portrait' ? 760 : 980,
    Math.floor(Math.min(bounds.width, bounds.height * ratio))));
}
