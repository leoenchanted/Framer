import { useEffect } from 'react';
import { loadImageFromUrl } from '../utils/imageUtils.js';
import { extractColorsFromImage } from '../utils/colorExtractor.js';
import { readPhotoExif } from '../utils/exifReader.js';

function thumbnail(image) {
  const ratio = Math.min(1, 480 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.82);
}

// Keep the queue alive when navigating to the index. Removing a photo or
// switching templates invalidates only the in-flight operation for that file.
export function usePhotoProcessing(photos, templateId, dispatch) {
  const pending = photos.find(photo => !photo.ready);
  const file = pending?.file;
  const url = pending?.url;
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    async function process() {
      try {
        const image = await loadImageFromUrl(url, 15000);
        if (cancelled) return;
        const dimensions = { width: image.naturalWidth, height: image.naturalHeight };
        const [exif, colors] =
          templateId === 'film-roll' || templateId === 'swipe-collage'
            ? [{}, []]
            : await Promise.all([
                templateId === 'single-character' ? {} : readPhotoExif(file),
                extractColorsFromImage(image, 5, {
                  dominantFirst: templateId === 'single-character',
                }).catch(() => []),
              ]);
        if (!cancelled)
          dispatch({
            type: 'PATCH_PHOTO',
            payload: {
              id: url,
              patch: { dimensions, exif, colors, thumbnail: thumbnail(image), ready: true },
            },
          });
      } catch {
        if (!cancelled)
          dispatch({
            type: 'REMOVE_PHOTO',
            payload: {
              id: url,
              error: file.name + ' 无法解码，请从相册导出 JPG / PNG 后重试。',
            },
          });
      }
    }
    process();
    return () => {
      cancelled = true;
    };
  }, [url, file, templateId, dispatch]);
}
