import html2canvas from 'html2canvas';
import { getQualitySizeScale } from '../templates/PaletteCard/paletteCardLayout.js';

export async function exportPreview(settings, quality) {
  const previewEl = document.querySelector('[data-template-root]');
  if (!previewEl) throw new Error('No preview element found');

  // Clone the preview for off-screen rendering at full resolution
  const clone = previewEl.cloneNode(true);
  const exportMode = clone.dataset.exportMode || '';
  const isScalePreviewExport = exportMode === 'scale-preview';
  const isFixedExportFrame = clone.hasAttribute('data-fixed-export-frame');
  const previewRect = previewEl.getBoundingClientRect();
  const previewWidth = Math.round(previewRect.width);
  const previewHeight = Math.round(previewRect.height);
  const baseExportWidth =
    Number(clone.dataset.exportBaseWidth) || Number(clone.dataset.exportWidth);
  const baseExportHeight =
    Number(clone.dataset.exportBaseHeight) || Number(clone.dataset.exportHeight);
  const sizeScale = getQualitySizeScale(quality);
  const targetExportWidth = baseExportWidth
    ? Math.round(baseExportWidth * sizeScale)
    : previewWidth;
  const targetExportHeight = baseExportHeight
    ? Math.round(baseExportHeight * sizeScale)
    : previewHeight;
  const renderScale = isScalePreviewExport
    ? Math.max(targetExportWidth / previewWidth, targetExportHeight / previewHeight)
    : 1;

  clone.style.position = 'absolute';
  clone.style.left = '-9999px';
  clone.style.top = '0';
  clone.style.width = isScalePreviewExport
    ? `${previewWidth}px`
    : isFixedExportFrame
      ? `${targetExportWidth}px`
      : 'auto';
  clone.style.height = isScalePreviewExport
    ? `${previewHeight}px`
    : isFixedExportFrame
      ? `${targetExportHeight}px`
      : 'auto';
  clone.style.maxWidth = 'none';
  clone.style.maxHeight = 'none';
  clone.style.transform = 'none';
  clone.style.overflow = isFixedExportFrame || isScalePreviewExport ? 'hidden' : 'visible';

  // Remove any CSS-imposed size limits on the image
  const imgs = clone.querySelectorAll('img');
  imgs.forEach(img => {
    img.style.maxWidth = 'none';
    img.style.maxHeight = 'none';
    if (isScalePreviewExport) {
      return;
    }
    if (isFixedExportFrame) {
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
    } else {
      img.style.width = 'auto';
      img.style.height = 'auto';
    }
  });

  document.body.appendChild(clone);

  try {
    await Promise.all([...imgs].map(img => img.decode()));
    return await html2canvas(clone, {
      scale: renderScale,
      useCORS: true,
      allowTaint: false,
      backgroundColor: settings.bgColor || '#ffffff',
      width: isScalePreviewExport ? previewWidth : undefined,
      height: isScalePreviewExport ? previewHeight : undefined,
    });
  } finally {
    clone.remove();
  }
}
