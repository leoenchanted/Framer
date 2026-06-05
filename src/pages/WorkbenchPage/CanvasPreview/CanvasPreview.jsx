import { Suspense, useRef } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import EmptyState from './EmptyState.jsx';
import styles from './CanvasPreview.module.css';

export default function CanvasPreview({ template }) {
  const { state } = useEditor();
  const { imageBlobUrl, settings, imageDimensions, extractedColors } = state;
  const previewRef = useRef(null);
  const { Component: TemplateComponent } = template;

  return (
    <div className={styles.container} data-canvas-preview>
      {!imageBlobUrl ? (
        <EmptyState />
      ) : (
        <div
          className={`${styles.canvasHolder} ${template.fitPreview ? styles.fitPreview : ''}`}
          data-preview-bounds
        >
          <div
            className={`${styles.scaledWrapper} ${template.fitPreview ? styles.fitPreviewWrapper : ''}`}
            ref={previewRef}
          >
            <Suspense fallback={<div className={styles.loading}>LOADING TEMPLATE...</div>}>
              <TemplateComponent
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
  );
}
