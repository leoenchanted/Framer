export function createBlobUrl(file) {
  return URL.createObjectURL(file);
}

export function getImageDimensionsFromUrl(src, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let timeoutId;

    function cleanup() {
      window.clearTimeout(timeoutId);
      img.onload = null;
      img.onerror = null;
    }

    img.onload = () => {
      cleanup();
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };

    img.onerror = () => {
      cleanup();
      reject(new Error('Image decode failed'));
    };

    timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error('Image decode timed out'));
    }, timeoutMs);

    img.src = src;
  });
}

export function revokeBlobUrl(url) {
  if (url) URL.revokeObjectURL(url);
}
