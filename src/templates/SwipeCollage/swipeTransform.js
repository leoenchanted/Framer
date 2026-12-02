export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const initialPose = { x: 0, y: 0, zoom: 1, angle: 0, locked: true };
export const minScale = 0.05,
  maxScale = 12;
export function angleDegrees(angle) {
  return ((((angle + 180) % 360) + 360) % 360) - 180;
}
export function rotate(x, y, angle) {
  const r = (angle * Math.PI) / 180;
  return { x: Math.cos(r) * x - Math.sin(r) * y, y: Math.sin(r) * x + Math.cos(r) * y };
}
export function extent(w, h, angle) {
  const a = rotate(1, 0, angle);
  return { w: Math.abs(a.x) * w + Math.abs(a.y) * h, h: Math.abs(a.y) * w + Math.abs(a.x) * h };
}

export function positionPose(layer, spread, cx, cy, patch = {}) {
  return {
    ...layer.pose,
    ...patch,
    x: (cx - layer.baseX) / spread.preset.width,
    y: (cy - layer.baseY) / spread.height,
  };
}

// Pointer deltas are projected into the layer's unrotated coordinate system.
// Moving the centre by half the rotated size change fixes the opposite handle in world space.
export function resizePose(layer, spread, hx, hy, dx, dy) {
  const delta = rotate(dx, dy, -layer.rotate);
  const { w, h, baseW, baseH, pose } = layer;
  let nextW, nextH;
  if (pose.locked) {
    const ax = hx * w,
      ay = hy * h;
    const factor = clamp(
      1 + (ax * delta.x + ay * delta.y) / (ax * ax + ay * ay),
      Math.max((minScale * baseW) / w, (minScale * baseH) / h),
      Math.min((maxScale * baseW) / w, (maxScale * baseH) / h)
    );
    nextW = w * factor;
    nextH = h * factor;
  } else {
    nextW = clamp(w + hx * delta.x, minScale * baseW, maxScale * baseW);
    nextH = clamp(h + hy * delta.y, minScale * baseH, maxScale * baseH);
  }
  const shift = rotate((hx * (nextW - w)) / 2, (hy * (nextH - h)) / 2, layer.rotate);
  return positionPose(layer, spread, layer.cx + shift.x, layer.cy + shift.y, {
    zoom: nextW / baseW,
    zoomY: nextH / baseH,
  });
}

export function placeLayer(layer, pose, metrics) {
  const { baseX, baseY, baseW, baseH } = layer;
  const p = { ...initialPose, ...pose };
  const w = baseW * p.zoom,
    h = baseH * (p.zoomY ?? p.zoom);
  const bounds = extent(w, h, p.angle);
  const marginX = Math.min(bounds.w, 32),
    marginY = Math.min(bounds.h, 32);
  const cx = clamp(
    baseX + p.x * metrics.preset.width,
    marginX - bounds.w / 2,
    metrics.width + bounds.w / 2 - marginX
  );
  const cy = clamp(
    baseY + p.y * metrics.height,
    marginY - bounds.h / 2,
    metrics.height + bounds.h / 2 - marginY
  );
  return { ...layer, pose: p, cx, cy, x: cx - w / 2, y: cy - h / 2, w, h, rotate: p.angle, bounds };
}
