import { Suspense, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useEditor } from '../../../context/EditorContext.jsx';
import { prefersReducedMotion } from '../../../utils/motion.js';
import EmptyState from './EmptyState.jsx';
import styles from './CanvasPreview.module.css';

export default function CanvasPreview({ template }) {
  const { state } = useEditor();
  const { imageBlobUrl, settings, imageDimensions, extractedColors } = state;
  const previewRef = useRef(null);
  const motionRef = useRef(null);
  const settingsAnimationReadyRef = useRef(false);
  const { Component: TemplateComponent, interactivePreview, previewEmpty } = template;
  const sourceSize = imageDimensions?.width && imageDimensions?.height
    ? `${imageDimensions.width} × ${imageDimensions.height}`
    : '等待照片';

  useLayoutEffect(() => {
    settingsAnimationReadyRef.current = false;
    if (interactivePreview || !imageBlobUrl || !motionRef.current || prefersReducedMotion()) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        motionRef.current,
        { scale: 0.97, opacity: 0.45 },
        { scale: 1, opacity: 1, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity' }
      );
    }, motionRef);

    return () => context.revert();
  }, [imageBlobUrl, interactivePreview]);

  useLayoutEffect(() => {
    if (interactivePreview || !imageBlobUrl || !motionRef.current) return;
    if (!settingsAnimationReadyRef.current) {
      settingsAnimationReadyRef.current = true;
      return undefined;
    }
    if (prefersReducedMotion()) return undefined;

    gsap.killTweensOf(motionRef.current);
    gsap.fromTo(
      motionRef.current,
      { scale: 0.988 },
      { scale: 1, duration: 0.18, ease: 'power2.out', clearProps: 'transform' }
    );

    return () => gsap.killTweensOf(motionRef.current);
  }, [imageBlobUrl, settings, interactivePreview]);

  return (
    <div className={styles.container} data-canvas-preview>
      <div className={styles.stageMeta}>
        <div><span className={styles.liveDot} /> LIVE CANVAS <b>{sourceSize}</b></div>
        <span>sRGB / LOCAL PROCESSING</span>
      </div>
      <div className={styles.canvasZone}>
        <span className={styles.topNote}>Responsive preview / natural pixel export</span>
        <span className={styles.sideNote}>Editorial working area</span>
        {!imageBlobUrl && !previewEmpty ? (
          <EmptyState template={template} />
        ) : (
          <div
            className={`${styles.canvasHolder} ${template.fitPreview ? styles.fitPreview : ''}`}
            data-preview-bounds
          >
            <div
              className={`${styles.scaledWrapper} ${template.fitPreview ? styles.fitPreviewWrapper : ''}`}
              ref={motionRef}
            >
              <Suspense fallback={<div className={styles.loading}>LOADING TEMPLATE...</div>}>
                <TemplateComponent
                  photos={state.photos}
                  photo={state.photo}
                  imageSrc={imageBlobUrl}
                  settings={settings}
                  imageDimensions={imageDimensions}
                  extractedColors={extractedColors}
                  ref={previewRef}
                />
              </Suspense>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
