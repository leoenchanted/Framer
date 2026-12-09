import { Suspense, useLayoutEffect, useRef } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import { useOptics } from '../../../components/optics/OpticalStudio.jsx';
import StudioIcon from '../../../components/ui/StudioIcon.jsx';
import { filmMetrics } from '../../../templates/FilmRoll/filmLayout.js';
import { gsap } from 'gsap';

function FilmPagination({ photos, settings, dispatch }) {
  const { pages } = filmMetrics(photos.length, settings);
  const active = Math.min(settings.sliceIndex, pages - 1);
  const jump = value => dispatch({ type: 'UPDATE_SETTING', payload: { key: 'sliceIndex', value } });
  return (
    <div className="stage-float-bar" role="group" aria-label="切片预览">
      <button
        type="button"
        className="seg-btn"
        disabled={active <= 0}
        onClick={() => jump(active - 1)}
      >
        上一切片
      </button>
      <output className="tabular-nums stage-count">
        切片 {active + 1} / {pages}
      </output>
      <button
        type="button"
        className="seg-btn"
        disabled={active >= pages - 1}
        onClick={() => jump(active + 1)}
      >
        下一切片
      </button>
    </div>
  );
}

export default function CanvasPreview({
  template,
  inspect,
  onSize,
  onImport,
  onDemo,
  loadingDemo,
}) {
  const { state, dispatch } = useEditor();
  const { reduced } = useOptics();
  const { imageBlobUrl, settings, imageDimensions, extractedColors, photos } = state;
  const empty = !imageBlobUrl && !template.previewEmpty;
  const pagination = !empty && template.id === 'film-roll' && settings.layout === 'slices';
  const { Component: TemplateComponent } = template;
  const stage = useRef(null);
  const artwork = useRef(null);

  useLayoutEffect(() => {
    if (empty) {
      onSize('0 × 0 px');
      return;
    }
    const box = artwork.current;
    let render = null;
    const sizes = new ResizeObserver(readSize);
    function readSize() {
      const root = box.querySelector('[data-template-root]');
      if (root !== render) {
        if (render) sizes.unobserve(render);
        if (root) sizes.observe(root);
        render = root;
      }
      const { exportBaseWidth, exportBaseHeight, exportWidth, exportHeight } = root?.dataset || {};
      const width = Number(exportBaseWidth || exportWidth || root?.offsetWidth || 0);
      const height = Number(exportBaseHeight || exportHeight || root?.offsetHeight || 0);
      onSize(`${width} × ${height} px`);
    }
    const repaint = new MutationObserver(readSize);
    repaint.observe(box, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        'data-export-base-width',
        'data-export-base-height',
        'data-export-width',
        'data-export-height',
      ],
    });
    readSize();
    return () => {
      repaint.disconnect();
      sizes.disconnect();
    };
  }, [empty, onSize]);

  useLayoutEffect(() => {
    const surface = stage.current,
      target = artwork.current;
    if (empty || reduced || !target) return;
    if (!inspect) {
      gsap.to(target, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.4,
        overwrite: true,
        clearProps: 'transform',
      });
      return () => gsap.killTweensOf(target);
    }

    const duration = { duration: 0.5, ease: 'power3.out' };
    const tiltX = gsap.quickTo(target, 'rotationX', duration);
    const tiltY = gsap.quickTo(target, 'rotationY', duration);
    function move(event) {
      const rect = surface.getBoundingClientRect();
      tiltX(-((event.clientY - rect.top) / rect.height - 0.5) * 18);
      tiltY(((event.clientX - rect.left) / rect.width - 0.5) * 18);
    }
    function rest() {
      tiltX(0);
      tiltY(0);
    }
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerleave', rest);
    return () => {
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerleave', rest);
      gsap.killTweensOf(target);
    };
  }, [empty, inspect, reduced]);

  return (
    <div
      className={'stage-viewport' + (pagination ? ' has-pagination' : '')}
      id="stage-viewport"
      ref={stage}
      data-canvas-preview
    >
      {pagination && <FilmPagination photos={photos} settings={settings} dispatch={dispatch} />}
      {empty ? (
        <div className="stage-empty" id="stage-empty">
          <span className="stage-empty-icon">
            <StudioIcon name="import" />
          </span>
          <div className="stage-empty-label">拖入照片至此，或点击下方导入</div>
          <div className="stage-empty-actions">
            <button
              className="btn-primary"
              type="button"
              id="empty-upload-btn"
              data-cursor="magnet"
              onClick={onImport}
            >
              选择照片
            </button>
            <button
              className="btn-ghost"
              type="button"
              id="empty-sample-btn"
              data-cursor="magnet"
              disabled={loadingDemo}
              onClick={onDemo}
            >
              载入示例
            </button>
          </div>
        </div>
      ) : (
        <div
          className={'stage-canvas-wrap' + (inspect ? ' inspect-3d' : '')}
          id="stage-canvas-wrap"
          ref={artwork}
          data-cursor={inspect ? 'drag' : undefined}
          data-preview-bounds
        >
          <div
            className={'stage-preview-frame' + (template.fitPreview ? ' fit-preview' : '')}
            inert={template.interactivePreview && inspect}
          >
            <Suspense fallback={<span role="status">正在载入模板…</span>}>
              <TemplateComponent
                photos={photos}
                photo={state.photo}
                imageSrc={imageBlobUrl}
                settings={settings}
                imageDimensions={imageDimensions}
                extractedColors={extractedColors}
              />
            </Suspense>
          </div>
        </div>
      )}
    </div>
  );
}
