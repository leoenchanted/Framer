import { useState, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { useEditor } from '../context/EditorContext.jsx';
import { getQualitySizeScale } from '../templates/PaletteCard/paletteCardLayout.js';
import { getTemplateById } from '../templates/registry.js';

export function useExport() {
  const { state } = useEditor();
  const [isExporting, setIsExporting] = useState(false);

  // Destructure state for cleaner deps
  const {
    imageBlobUrl,
    currentTemplateId,
    imageDimensions,
    settings,
    extractedColors,
  } = state;

  const executeExport = useCallback(async (quality) => {
    if (!imageBlobUrl || !currentTemplateId) return;

    setIsExporting(true);

    try {
      const template = getTemplateById(currentTemplateId);

      // If template has a custom Canvas export function, use it for high-quality rendering
      if (template?.exportCanvas) {
        const previewEl = document.querySelector('[data-template-root]');
        const previewRect = previewEl ? previewEl.getBoundingClientRect() : { width: 0, height: 0 };
        const canvas = await template.exportCanvas({
          imageBlobUrl,
          imageDimensions,
          settings,
          extractedColors,
          quality,
          previewWidth: previewRect.width,
          previewHeight: previewRect.height,
        });

        const format = quality >= 1.0 ? 'image/png' : 'image/jpeg';
        const ext = format === 'image/png' ? 'png' : 'jpg';

        canvas.toBlob(
          (blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `FrameOS_${currentTemplateId}_${Date.now()}.${ext}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            setIsExporting(false);
          },
          format,
          quality
        );

        return;
      }

      if (template?.exportStrategy === 'canvas') {
        throw new Error(`Template "${currentTemplateId}" declares Canvas export but has no export.js implementation`);
      }

      // Fallback to html2canvas for other templates
      // Get the currently rendered preview element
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
      const baseExportWidth = Number(clone.dataset.exportBaseWidth) || Number(clone.dataset.exportWidth);
      const baseExportHeight = Number(clone.dataset.exportBaseHeight) || Number(clone.dataset.exportHeight);
      const sizeScale = getQualitySizeScale(quality);
      const targetExportWidth = baseExportWidth ? Math.round(baseExportWidth * sizeScale) : previewWidth;
      const targetExportHeight = baseExportHeight ? Math.round(baseExportHeight * sizeScale) : previewHeight;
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
      imgs.forEach((img) => {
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

      // Wait for images to be loaded
      await Promise.all(
        Array.from(clone.querySelectorAll('img')).map((img) => {
          if (img.complete && img.naturalWidth > 0) return Promise.resolve();
          return new Promise((r) => {
            img.onload = r;
            img.onerror = r;
          });
        })
      );

      // Small delay for layout
      await new Promise((r) => setTimeout(r, 50));

      const canvas = await html2canvas(clone, {
        scale: renderScale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: settings.bgColor || '#ffffff',
        width: isScalePreviewExport ? previewWidth : undefined,
        height: isScalePreviewExport ? previewHeight : undefined,
      });

      // Download
      const format = quality >= 1.0 ? 'image/png' : 'image/jpeg';
      const ext = format === 'image/png' ? 'png' : 'jpg';
      canvas.toBlob(
        (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `FrameOS_${currentTemplateId}_${Date.now()}.${ext}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          document.body.removeChild(clone);
          setIsExporting(false);
        },
        format,
        quality
      );
    } catch (err) {
      console.error('Export failed:', err);
      setIsExporting(false);
    }
  }, [imageBlobUrl, currentTemplateId, imageDimensions, settings, extractedColors]);

  return { executeExport, isExporting };
}
