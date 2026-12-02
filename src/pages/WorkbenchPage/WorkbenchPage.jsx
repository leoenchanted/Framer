import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import { getTemplateById } from '../../templates/registry.js';
import ControlPanel from './ControlPanel/ControlPanel.jsx';
import CanvasPreview from './CanvasPreview/CanvasPreview.jsx';
import styles from './WorkbenchPage.module.css';

export default function WorkbenchPage() {
  const { templateId } = useParams();
  const { state, dispatch } = useEditor();
  const layoutRef = useRef(null);

  const template = getTemplateById(templateId);

  useEffect(() => {
    if (template && state.currentTemplateId !== templateId) {
      dispatch({
        type: 'SELECT_TEMPLATE',
        payload: {
          templateId: template.id,
          defaultSettings: template.defaultSettings,
        },
      });
    }
  }, [templateId, template, state.currentTemplateId, dispatch]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    function syncMobileFrame() {
      const isMobile = mobileQuery.matches;
      document.body.style.overflow = isMobile ? 'hidden' : previousBodyOverflow;
      document.documentElement.style.overflow = isMobile ? 'hidden' : previousHtmlOverflow;

      if (!layoutRef.current) return;

      if (!isMobile) {
        layoutRef.current.style.removeProperty('--workbench-mobile-height');
        return;
      }

      const rect = layoutRef.current.getBoundingClientRect();
      const bodyStyle = window.getComputedStyle(document.body);
      const bottomPadding = Number.parseFloat(bodyStyle.paddingBottom) || 0;
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const availableHeight = Math.max(0, viewportHeight - rect.top - bottomPadding);

      layoutRef.current.style.setProperty(
        '--workbench-mobile-height',
        `${Math.floor(availableHeight)}px`
      );
    }

    syncMobileFrame();
    window.addEventListener('resize', syncMobileFrame);
    window.addEventListener('orientationchange', syncMobileFrame);
    window.visualViewport?.addEventListener('resize', syncMobileFrame);
    mobileQuery.addEventListener?.('change', syncMobileFrame);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      layoutRef.current?.style.removeProperty('--workbench-mobile-height');
      window.removeEventListener('resize', syncMobileFrame);
      window.removeEventListener('orientationchange', syncMobileFrame);
      window.visualViewport?.removeEventListener('resize', syncMobileFrame);
      mobileQuery.removeEventListener?.('change', syncMobileFrame);
    };
  }, [state.currentTemplateId]);

  if (!template) {
    return <div className={styles.notFound}>TEMPLATE NOT FOUND // 404</div>;
  }

  if (state.currentTemplateId !== templateId) return null;

  return (
    <div className={styles.layout} ref={layoutRef}>
      <div className={styles.controlsPane}>
        <ControlPanel key={templateId} template={template} />
      </div>
      <div className={styles.previewPane}>
        <CanvasPreview template={template} />
      </div>
    </div>
  );
}
