import { clamp, placeLayer } from './swipeTransform.js';
import { emptyArtwork, textBlock } from './swipeArtwork.js';

export const screenPresets = [
  { label: '4:5', width: 1080, height: 1350 },
  { label: '3:4', width: 1080, height: 1440 },
  { label: '1:1', width: 1080, height: 1080 },
  { label: '9:16', width: 1080, height: 1920 },
  { label: '16:9', width: 1920, height: 1080 },
];
export const minScreens = 2;
export const maxScreens = 20;

export function screenCount(settings) {
  return clamp(Math.round(Number(settings.screenCount) || 3), minScreens, maxScreens);
}

function photoRatio(photo) {
  return photo.dimensions ? photo.dimensions.width / photo.dimensions.height : 1.5;
}

export function spreadMetrics(photos, settings) {
  const count = screenCount(settings);
  const ratios = photos.map(photoRatio);
  const totalRatio = ratios.reduce((sum, ratio) => sum + ratio, 0);
  // Closest aspect in log space minimises proportional crop in either orientation.
  const ideal = photos.length ? totalRatio / count : 4 / 5;
  const error = preset => Math.abs(Math.log(preset.width / preset.height / ideal));
  const preset =
    screenPresets.find(p => p.label === settings.screenAspect) ||
    screenPresets.reduce((best, p) => (error(p) < error(best) ? p : best));
  return { count, preset, ratios, totalRatio, width: preset.width * count, height: preset.height };
}

export function buildSpread(photos, settings, draft) {
  const metrics = spreadMetrics(photos, settings);
  const { width, height, ratios, totalRatio, preset } = metrics;
  const artwork = settings.artwork?.present || emptyArtwork;
  let left = 0;
  const layers = photos.map((photo, index) => {
    const ratio = ratios[index];
    const slot = (width * ratio) / totalRatio;
    const centerX = left + slot / 2;
    left += slot;
    const collage = settings.arrangement === 'collage';
    const baseWidth = collage ? Math.min(slot * 1.18, height * ratio * 0.84) : slot;
    const baseHeight = collage ? baseWidth / ratio : height;
    const centerY = collage && photos.length > 1 ? height * (index % 2 ? 0.59 : 0.41) : height / 2;
    // Preserve the original cover crop when a user stretches a layer.
    const cropWidth = Math.min(1, baseWidth / baseHeight / ratio);
    const cropHeight = Math.min(1, ratio / (baseWidth / baseHeight));
    const crop = { x: (1 - cropWidth) / 2, y: (1 - cropHeight) / 2, w: cropWidth, h: cropHeight };
    return placeLayer(
      {
        id: photo.id,
        kind: 'photo',
        name: photo.file.name,
        src: photo.url,
        thumbnail: photo.thumbnail,
        crop,
        baseX: centerX,
        baseY: centerY,
        baseW: baseWidth,
        baseH: baseHeight,
      },
      draft?.id === photo.id ? draft.pose : artwork.poses[photo.id] || photo.swipePose,
      metrics
    );
  });
  for (const text of artwork.texts) {
    const block = textBlock(text, Math.max(preset.width, width * 0.92));
    layers.push(
      placeLayer(
        {
          id: text.id,
          kind: 'text',
          name: text.value,
          block,
          baseX: width * text.anchorX,
          baseY: height * text.anchorY,
          baseW: block.w,
          baseH: block.h,
        },
        draft?.id === text.id ? draft.pose : artwork.poses[text.id],
        metrics
      )
    );
  }
  return { ...metrics, layers, background: settings.canvasColor };
}

export function viewSpread(spread, page = null) {
  const { preset, count, height, background } = spread;
  const pageIndex = page == null ? null : clamp(Math.round(page), 0, count - 1);
  const offset = pageIndex == null ? 0 : pageIndex * preset.width;
  const width = pageIndex == null ? spread.width : preset.width;
  const items = spread.layers
    .filter(
      layer =>
        layer.cx - layer.bounds.w / 2 < offset + width && layer.cx + layer.bounds.w / 2 > offset
    )
    .map(layer => ({ ...layer, x: layer.x - offset }));
  return { width, height, background, items, offset };
}
