export const ASPECT_PRESETS = [
  { value: '4:3', width: 4, height: 3 },
  { value: '16:9', width: 16, height: 9 },
  { value: '20:9', width: 20, height: 9 },
  { value: '5:4', width: 5, height: 4 },
];

const DEFAULT_ASPECT = ASPECT_PRESETS[0];
const MIN_EXPORT_WIDTH = 900;
const MAX_EXPORT_LONG_EDGE = 6000;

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

export function getPaletteCardLayout({
  imageDimensions,
  aspectPreset = 'auto',
  photoPosition = 'auto',
  quality = 1,
} = {}) {
  const orientation = getImageOrientation(imageDimensions);
  const selectedAspect = resolveAspectPreset(aspectPreset, imageDimensions);
  const actualAspect =
    orientation === 'portrait'
      ? { width: selectedAspect.height, height: selectedAspect.width }
      : { width: selectedAspect.width, height: selectedAspect.height };
  const actualRatio = actualAspect.width / actualAspect.height;
  const layout =
    photoPosition && photoPosition !== 'auto'
      ? photoPosition
      : orientation === 'portrait'
        ? 'top'
        : 'left';
  const isVerticalLayout = layout === 'top' || layout === 'bottom';
  const baseSize = getBaseExportSize({
    imageDimensions,
    actualRatio,
    isVerticalLayout,
  });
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
    actualAspectLabel: `${actualAspect.width}:${actualAspect.height}`,
    layout,
    isVerticalLayout,
    baseSize,
    exportSize,
    sizeScale,
  };
}

function getBaseExportSize({ imageDimensions, actualRatio, isVerticalLayout }) {
  if (!imageDimensions?.width || !imageDimensions?.height) {
    return constrainSize({ width: 2400, height: Math.round(2400 / actualRatio) });
  }

  const imageWidth = imageDimensions.width;
  const imageHeight = imageDimensions.height;

  if (isVerticalLayout) {
    const height = Math.min(imageWidth / actualRatio, imageHeight * 2);
    return constrainSize({
      width: Math.round(height * actualRatio),
      height: Math.round(height),
    });
  }

  const width = Math.min(imageWidth * 2, imageHeight * actualRatio);
  return constrainSize({
    width: Math.round(width),
    height: Math.round(width / actualRatio),
  });
}

function constrainSize(size) {
  const longEdge = Math.max(size.width, size.height);
  const minScale = size.width < MIN_EXPORT_WIDTH ? MIN_EXPORT_WIDTH / size.width : 1;
  const maxScale = longEdge > MAX_EXPORT_LONG_EDGE ? MAX_EXPORT_LONG_EDGE / longEdge : 1;
  const scale = Math.min(minScale, maxScale);

  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
}
