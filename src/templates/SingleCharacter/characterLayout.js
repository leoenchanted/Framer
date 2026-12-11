export const characterFace = '"PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
export const characterFont = '600 100px ' + characterFace;
export const sentenceUnits = { width: 142, height: 100 };
export const period = { x: 124, y: 83, radius: 13, stroke: 5 };
export const stretchRange = { min: 35, max: 255 };
export const defaultPose = { x: 0.79, y: 0.78, width: 100, height: 86 };

const singleHan = /[\p{Unified_Ideograph}\u3007][\uFE00-\uFE0F\u{E0100}-\u{E01EF}]?/u;
const handleEdges = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1], both: [1, 1] };

export function firstHan(value = '') {
  return value.match(singleHan)?.[0] || '';
}

export function sentenceColor(settings, palette = []) {
  return settings.characterColor || palette[0] || '#f4f0e8';
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function sentenceBox(image, pose) {
  const unit = (Math.min(image.width, image.height) * 0.25) / 100;
  const unitWidth = (sentenceUnits.width * unit) / 100;
  const unitHeight = (sentenceUnits.height * unit) / 100;
  const width = unitWidth * pose.width;
  const height = unitHeight * pose.height;
  const x = clamp(pose.x * image.width - width / 2, 0, image.width - width);
  const y = clamp(pose.y * image.height - height / 2, 0, image.height - height);
  return { x, y, width, height, unitWidth, unitHeight };
}

function stretchAxis(start, length, unit, limit, delta, edge) {
  const anchor = edge < 0 ? start + length : start;
  const room = edge < 0 ? anchor : limit - anchor;
  const size = clamp(
    Math.round((length + delta * edge) / unit),
    stretchRange.min,
    Math.min(stretchRange.max, Math.floor(room / unit + 0.00001))
  );
  return [size, (anchor + (edge * size * unit) / 2) / limit];
}

export function dragSentence(image, pose, start, handle, dx, dy) {
  if (handle === 'move') {
    const x = start.x + start.width / 2 + dx;
    const y = start.y + start.height / 2 + dy;
    return {
      ...pose,
      x: clamp(x, start.width / 2, image.width - start.width / 2) / image.width,
      y: clamp(y, start.height / 2, image.height - start.height / 2) / image.height,
    };
  }

  const stretched = { ...pose };
  const [horizontal, vertical] = handleEdges[handle];
  if (horizontal)
    [stretched.width, stretched.x] = stretchAxis(
      start.x,
      start.width,
      start.unitWidth,
      image.width,
      dx,
      horizontal
    );
  if (vertical)
    [stretched.height, stretched.y] = stretchAxis(
      start.y,
      start.height,
      start.unitHeight,
      image.height,
      dy,
      vertical
    );
  return stretched;
}

let measure;

export function measureGlyph(glyph) {
  measure ??= document.createElement('canvas').getContext('2d');
  measure.font = characterFont;
  const metrics = measure.measureText(glyph);
  const left = metrics.actualBoundingBoxLeft ?? 0;
  const right = metrics.actualBoundingBoxRight ?? metrics.width;
  const top = metrics.actualBoundingBoxAscent ?? 80;
  const bottom = metrics.actualBoundingBoxDescent ?? 10;
  const baseline =
    (100 + (metrics.fontBoundingBoxAscent ?? 90) - (metrics.fontBoundingBoxDescent ?? 10)) / 2;
  return {
    x: (100 + left - right) / 2,
    y: 50 + (top - bottom) / 2,
    baseline,
  };
}
