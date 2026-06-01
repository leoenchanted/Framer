import { useState, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { useEditor } from '../context/EditorContext.jsx';

export function useExport() {
  const { state } = useEditor();
  const [isExporting, setIsExporting] = useState(false);

  const executeExport = useCallback(async (quality) => {
    if (!state.imageBlobUrl || !state.currentTemplateId) return;

    setIsExporting(true);

    try {
      // Get the currently rendered preview element
      const previewEl = document.querySelector('[data-template-root]');
      if (!previewEl) throw new Error('No preview element found');

      // Clone the preview for off-screen rendering at full resolution
      const clone = previewEl.cloneNode(true);
      const isFixedExportFrame = clone.hasAttribute('data-fixed-export-frame');
      const exportWidth = Number(clone.dataset.exportWidth) || clone.offsetWidth;
      const exportHeight = Number(clone.dataset.exportHeight) || clone.offsetHeight;

      clone.style.position = 'absolute';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      clone.style.width = isFixedExportFrame ? `${exportWidth}px` : 'auto';
      clone.style.height = isFixedExportFrame ? `${exportHeight}px` : 'auto';
      clone.style.maxWidth = 'none';
      clone.style.maxHeight = 'none';
      clone.style.transform = 'none';
      clone.style.overflow = isFixedExportFrame ? 'hidden' : 'visible';

      // Remove any CSS-imposed size limits on the image
      const imgs = clone.querySelectorAll('img');
      imgs.forEach((img) => {
        img.style.maxWidth = 'none';
        img.style.maxHeight = 'none';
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
        scale: 1,
        useCORS: true,
        allowTaint: false,
        backgroundColor: state.settings.bgColor || '#ffffff',
      });

      // Download
      const format = quality >= 1.0 ? 'image/png' : 'image/jpeg';
      const ext = format === 'image/png' ? 'png' : 'jpg';
      canvas.toBlob(
        (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `FrameOS_${state.currentTemplateId}_${Date.now()}.${ext}`;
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
  }, [state.imageBlobUrl, state.currentTemplateId, state.settings.bgColor]);

  return { executeExport, isExporting };
}
