import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useParams } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import { getTemplateById } from '../../templates/registry.js';
import { prefersReducedMotion } from '../../utils/motion.js';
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

  useLayoutEffect(() => {
    if (!template || !layoutRef.current || prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
      timeline
        .from(layoutRef.current, { opacity: 0, duration: 0.24 })
        .from(`.${styles.toolrail} button`, {
          x: -14,
          opacity: 0,
          duration: 0.28,
          stagger: 0.04,
        }, '-=0.16')
        .from(`.${styles.previewPane}`, {
          scale: template.interactivePreview ? 1 : 0.995,
          opacity: 0.5,
          duration: 0.3,
        }, '-=0.25')
        .from(`.${styles.controlsPane}`, {
          x: 22,
          opacity: 0,
          duration: 0.3,
        }, '-=0.28');
    }, layoutRef);

    return () => context.revert();
  }, [templateId, template, state.currentTemplateId]);

  if (!template) {
    return <div className={styles.notFound}>TEMPLATE NOT FOUND // 404</div>;
  }
  if (state.currentTemplateId !== templateId) return null;

  const hasContent =
    state.photos.length >= (template.minPhotos || 1) ||
    template.hasOverlayContent?.(state.settings);
  const canExport = hasContent && state.photos.every(photo => photo.ready);

  function openImagePicker() {
    document.getElementById('image-upload')?.click();
  }

  function openExportDialog() {
    document.getElementById('export-action')?.click();
  }

  function focusSettings() {
    document.querySelector('[data-inspector-scroll]')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className={styles.layout} ref={layoutRef}>
      <nav className={styles.toolrail} aria-label="工作台工具">
        <button type="button" className={styles.activeTool} onClick={focusSettings}>
          <span aria-hidden="true">▦</span>设置
        </button>
        <button type="button" onClick={openImagePicker}>
          <span aria-hidden="true">▧</span>图片
        </button>
        <button type="button" onClick={openExportDialog} disabled={!canExport}>
          <span aria-hidden="true">↓</span>导出
        </button>
      </nav>
      <div className={styles.previewPane}>
        <CanvasPreview template={template} />
      </div>
      <div className={styles.controlsPane}>
        <ControlPanel key={templateId} template={template} canExport={canExport} />
      </div>
    </div>
  );
}
