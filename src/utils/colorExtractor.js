export function extractColorsFromImage(imgElement, count = 5, { dominantFirst = false } = {}) {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const maxDim = 200;
      let w = imgElement.naturalWidth || imgElement.width;
      let h = imgElement.naturalHeight || imgElement.height;
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);

      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(imgElement, 0, 0, w, h);

      const imageData = ctx.getImageData(0, 0, w, h).data;
      const pixels = [];
      const step = Math.max(1, Math.floor(Math.sqrt((w * h) / 5000)));

      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          if (dominantFirst && imageData[i + 3] === 0) continue;
          pixels.push([imageData[i], imageData[i + 1], imageData[i + 2]]);
        }
      }

      const palette = quantizeColors(pixels, count, dominantFirst);
      resolve(palette);
    } catch (err) {
      reject(err);
    }
  });
}

function quantizeColors(pixels, k, dominantFirst) {
  if (pixels.length === 0) return ['#000000'];

  let centroids = [pixels[Math.floor(Math.random() * pixels.length)]];

  for (let i = 1; i < k; i++) {
    const distances = pixels.map((p) => {
      let minDist = Infinity;
      for (const c of centroids) {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < minDist) minDist = d;
      }
      return minDist;
    });

    const totalDist = distances.reduce((a, b) => a + b, 0);
    let r = Math.random() * totalDist;
    let idx = 0;
    for (let j = 0; j < distances.length; j++) {
      r -= distances[j];
      if (r <= 0) { idx = j; break; }
    }
    centroids.push(pixels[idx]);
  }

  const assignments = pixels.map((p) => {
    let minDist = Infinity;
    let best = 0;
    for (let i = 0; i < centroids.length; i++) {
      const d = (p[0] - centroids[i][0]) ** 2 + (p[1] - centroids[i][1]) ** 2 + (p[2] - centroids[i][2]) ** 2;
      if (d < minDist) { minDist = d; best = i; }
    }
    return best;
  });

  const clusters = Array.from({ length: k }, () => []);
  pixels.forEach((p, i) => clusters[assignments[i]].push(p));
  if (dominantFirst) clusters.sort((a, b) => b.length - a.length);

  const result = clusters
    .filter((c) => c.length > 0)
    .map((cluster) => {
      const sum = cluster.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], [0, 0, 0]);
      return [Math.round(sum[0] / cluster.length), Math.round(sum[1] / cluster.length), Math.round(sum[2] / cluster.length)];
    });

  return result.map((rgb) => {
    return '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join('');
  });
}
