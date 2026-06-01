export function getImageDimensions(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function createBlobUrl(file) {
  return URL.createObjectURL(file);
}

export function revokeBlobUrl(url) {
  if (url) URL.revokeObjectURL(url);
}
