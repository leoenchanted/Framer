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
      {!imageBlobUrl && !template.previewEmpty ? (
        <EmptyState template={template} />
      ) : (
        <div
          className={`${styles.canvasHolder} ${template.fitPreview ? styles.fitPreview : ''}`}
          data-preview-bounds
        >
          <div
            className={`${styles.scaledWrapper} ${template.fitPreview ? styles.fitPreviewWrapper : ''} ${template.interactivePreview ? styles.interactiveWrapper : ''}`}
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
  );
}
