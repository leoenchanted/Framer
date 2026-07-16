export const SOCIAL_ASPECT_PRESETS = [
  { value: 'original', label: '原图', width: null, height: null },
  { value: '3:4', label: '3:4', width: 3, height: 4 },
  { value: '4:5', label: '4:5', width: 4, height: 5 },
  { value: '1:1', label: '1:1', width: 1, height: 1 },
  { value: '9:16', label: '9:16', width: 9, height: 16 },
  { value: '16:9', label: '16:9', width: 16, height: 9 },
];

const DEFAULT_ASPECT = SOCIAL_ASPECT_PRESETS[1];
const FALLBACK_IMAGE_SIZE = { width: 1600, height: 900 };
const MAX_EXPORT_LONG_EDGE = 6000;
const REFERENCE_CANVAS_WIDTH = 1080;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getAlignmentFactor(value) {
  if (value === 'start' || value === 'left' || value === 'top') return 0;
  if (value === 'end' || value === 'right' || value === 'bottom') return 1;
  return 0.5;
}

export function getQualitySizeScale(quality) {
  if (quality >= 1) return 1;
  if (quality >= 0.9) return 0.8;
  return 0.5;
}

export function resolveSocialAspect(aspectPreset, imageDimensions) {
  const imageSize = imageDimensions?.width && imageDimensions?.height
    ? imageDimensions
    : FALLBACK_IMAGE_SIZE;

  if (aspectPreset === 'original') {
    return {
      value: 'original',
      label: '原图',
      width: imageSize.width,
      height: imageSize.height,
    };
  }

  return SOCIAL_ASPECT_PRESETS.find((preset) => preset.value === aspectPreset) || DEFAULT_ASPECT;
}

function constrainExportSize(size) {
  const longEdge = Math.max(size.width, size.height);
  const scale = longEdge > MAX_EXPORT_LONG_EDGE ? MAX_EXPORT_LONG_EDGE / longEdge : 1;

  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
}

export function getSocialCanvasBaseSize(imageDimensions, actualRatio) {
  const imageSize = imageDimensions?.width && imageDimensions?.height
    ? imageDimensions
    : FALLBACK_IMAGE_SIZE;
  const imageRatio = imageSize.width / imageSize.height;
  const rawSize = imageRatio >= actualRatio
    ? {
        width: imageSize.width,
        height: imageSize.width / actualRatio,
      }
    : {
        width: imageSize.height * actualRatio,
        height: imageSize.height,
      };

  return constrainExportSize(rawSize);
}

export function getContainedImageRect({
  canvasWidth,
  canvasHeight,
  imageDimensions,
  imageScale = 100,
  imageAlignX = 'center',
  imageAlignY = 'center',
}) {
  const imageSize = imageDimensions?.width && imageDimensions?.height
    ? imageDimensions
    : FALLBACK_IMAGE_SIZE;
  const containScale = Math.min(
    canvasWidth / imageSize.width,
    canvasHeight / imageSize.height
  );
  const userScale = clamp(Number(imageScale) || 100, 10, 100) / 100;
  const width = imageSize.width * containScale * userScale;
  const height = imageSize.height * containScale * userScale;
  const x = (canvasWidth - width) * getAlignmentFactor(imageAlignX);
  const y = (canvasHeight - height) * getAlignmentFactor(imageAlignY);

  return { x, y, width, height };
}

export function getScaledDecoration(value, canvasWidth) {
  return Math.max(0, (Number(value) || 0) * canvasWidth / REFERENCE_CANVAS_WIDTH);
}

export function getSocialCanvasLayout({
  imageDimensions,
  aspectPreset = '3:4',
  imageScale = 100,
  imageAlignX = 'center',
  imageAlignY = 'center',
  quality = 1,
} = {}) {
  const actualAspect = resolveSocialAspect(aspectPreset, imageDimensions);
  const actualRatio = actualAspect.width / actualAspect.height;
  const baseSize = getSocialCanvasBaseSize(imageDimensions, actualRatio);
  const sizeScale = getQualitySizeScale(quality);
  const exportSize = {
    width: Math.max(1, Math.round(baseSize.width * sizeScale)),
    height: Math.max(1, Math.round(baseSize.height * sizeScale)),
  };
  const imageRect = getContainedImageRect({
    canvasWidth: baseSize.width,
    canvasHeight: baseSize.height,
    imageDimensions,
    imageScale,
    imageAlignX,
    imageAlignY,
  });

  return {
    actualAspect,
    actualRatio,
    baseSize,
    exportSize,
    imageRect,
    sizeScale,
  };
}
