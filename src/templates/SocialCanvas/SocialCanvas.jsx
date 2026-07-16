import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import {
  getScaledDecoration,
  getSocialCanvasLayout,
} from './socialCanvasLayout.js';
import styles from './SocialCanvas.module.css';

function getFallbackPreviewBounds() {
  return { width: 980, height: 680 };
}

function getPreviewBoundsFromRoot(root) {
  if (typeof window === 'undefined' || !root) return getFallbackPreviewBounds();

  const holder = root.closest('[data-preview-bounds]');
  const rect = holder?.getBoundingClientRect();

  if (rect?.width && rect?.height) {
    return {
      width: Math.max(180, Math.floor(rect.width)),
      height: Math.max(180, Math.floor(rect.height)),
    };
  }

  return getFallbackPreviewBounds();
}

const SocialCanvas = forwardRef(function SocialCanvas(
  { imageSrc, settings, imageDimensions },
  ref
) {
  const rootRef = useRef(null);
  const [previewBounds, setPreviewBounds] = useState(getFallbackPreviewBounds);
  const layout = getSocialCanvasLayout({
    imageDimensions,
    aspectPreset: settings.aspectPreset || '3:4',
    imageScale: settings.imageScale ?? 100,
    imageAlignX: settings.imageAlignX || 'center',
    imageAlignY: settings.imageAlignY || 'center',
  });
  const { actualAspect, actualRatio, baseSize, imageRect } = layout;
  const previewMaxWidth = Math.floor(
    Math.min(previewBounds.width, previewBounds.height * actualRatio)
  );
  const frameWidth = Math.max(1, Math.min(980, previewMaxWidth));
  const imageStyle = {
    left: `${imageRect.x / baseSize.width * 100}%`,
    top: `${imageRect.y / baseSize.height * 100}%`,
    width: `${imageRect.width / baseSize.width * 100}%`,
    height: `${imageRect.height / baseSize.height * 100}%`,
    borderRadius: `${getScaledDecoration(settings.imageRadiusPx ?? 0, frameWidth)}px`,
    '--social-image-border-width': `${getScaledDecoration(settings.imageBorderWidthPx ?? 0, frameWidth)}px`,
    '--social-image-border-color': settings.imageBorderColor || '#000000',
  };

  const setRootRef = useCallback((node) => {
    rootRef.current = node;

    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  }, [ref]);

  useEffect(() => {
    function syncPreviewBounds() {
      setPreviewBounds(getPreviewBoundsFromRoot(rootRef.current));
    }

    syncPreviewBounds();

    const holder = rootRef.current?.closest('[data-preview-bounds]');
    const resizeObserver = typeof ResizeObserver !== 'undefined' && holder
      ? new ResizeObserver(syncPreviewBounds)
      : null;

    resizeObserver?.observe(holder);
    window.addEventListener('resize', syncPreviewBounds);
    window.visualViewport?.addEventListener('resize', syncPreviewBounds);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncPreviewBounds);
      window.visualViewport?.removeEventListener('resize', syncPreviewBounds);
    };
  }, []);

  return (
    <div
      ref={setRootRef}
      className={styles.root}
      data-template-root
      data-export-mode="scale-preview"
      data-export-base-width={baseSize.width}
      data-export-base-height={baseSize.height}
      style={{
        width: `min(100%, ${frameWidth}px)`,
        aspectRatio: `${actualAspect.width} / ${actualAspect.height}`,
        backgroundColor: settings.canvasColor || '#ffffff',
      }}
    >
      <div className={styles.imageFrame} style={imageStyle}>
        <img
          className={styles.image}
          src={imageSrc}
          alt=""
          draggable={false}
        />
      </div>
    </div>
  );
});

export default SocialCanvas;
