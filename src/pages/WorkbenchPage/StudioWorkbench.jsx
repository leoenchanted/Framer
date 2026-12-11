import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { OpticalLink, ThemeButton, useOptics } from '../../components/optics/OpticalStudio.jsx';
import StudioIcon from '../../components/ui/StudioIcon.jsx';
import { useEditor } from '../../context/EditorContext.jsx';
import { usePhotoImport } from '../../hooks/usePhotoImport.js';
import ControlPanel from './ControlPanel/ControlPanel.jsx';
import ExportDialog from './ControlPanel/ExportDialog.jsx';
import CanvasPreview from './CanvasPreview/CanvasPreview.jsx';
import PhotoQueue from './PhotoQueue.jsx';

export default function StudioWorkbench({ template }) {
  const { state } = useEditor();
  const location = useLocation();
  const { reduced, showToast } = useOptics();
  const { addFiles, loadDemo, loadingDemo } = usePhotoImport(template);
  const input = useRef(null);
  const inspector = useRef(null);
  const autoDemo = useRef(location.state?.demo && !state.photos.length);
  const loadExample = useRef(loadDemo);
  loadExample.current = loadDemo;
  const [inspect, setInspect] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [size, setSize] = useState('0 × 0 px');

  useEffect(() => {
    if (autoDemo.current) loadExample.current();
  }, []);

  const hasContent =
    state.photos.length >= (template.minPhotos || 1) ||
    template.hasOverlayContent?.(state.settings);
  const canExport =
    hasContent &&
    (template.collection
      ? state.photos.every(photo => photo.ready)
      : state.photos.some(photo => photo.ready)) &&
    (template.canExport?.(state.settings) ?? true);
  const back = location.state?.returnTo || (template.visibility === 'hidden' ? '/hide' : '/');
  const choosePhoto = () => input.current.click();
  const exportPhoto = () => setShowExport(true);

  function toggleInspect() {
    setInspect(!inspect);
    showToast(inspect ? '已切换为平面编辑' : '已开启 3D 实体检视');
  }

  function dropPhotos(event) {
    if (!event.dataTransfer.files.length) return;
    event.preventDefault();
    setDragging(false);
    addFiles(event.dataTransfer.files);
  }

  return (
    <main id="editor-view" aria-label={template.name + '工作台'}>
      <input
        type="file"
        id="image-upload"
        accept="image/*,.heic,.heif"
        multiple
        ref={input}
        hidden
        onChange={event => {
          addFiles(event.target.files);
          event.target.value = '';
        }}
      />
      <div className="editor-topbar">
        <div className="editor-top-left">
          <OpticalLink
            className="icon-btn"
            id="btn-back-gallery"
            data-cursor="magnet"
            to={back}
            aria-label="返回模板市场"
          >
            <StudioIcon name="back" />
            返回
          </OpticalLink>
          <span className="editor-title" id="editor-tpl-title">
            {template.name}
          </span>
          <span className="editor-res-badge tabular-nums" id="editor-res-badge">
            {size}
          </span>
        </div>
        <div className="editor-actions">
          <ThemeButton id="editor-theme-btn" />
          <button
            type="button"
            className="icon-btn"
            id="btn-load-samples"
            data-cursor="magnet"
            onClick={loadDemo}
            disabled={loadingDemo}
          >
            载入示例
          </button>
          <button
            type="button"
            className={'icon-btn' + (inspect ? ' active' : '')}
            id="btn-toggle-3d"
            data-cursor="magnet"
            aria-pressed={inspect}
            onClick={toggleInspect}
          >
            3D 实体检视
          </button>
          <button
            type="button"
            className="icon-btn primary"
            id="btn-open-export"
            data-cursor="magnet"
            onClick={exportPhoto}
            disabled={!canExport}
          >
            导出成片
          </button>
        </div>
      </div>
      <div className="editor-body">
        <nav className="editor-rail" aria-label="工作台工具">
          <button
            type="button"
            className="rail-btn active"
            id="rail-params"
            data-tip="参数设置"
            aria-label="参数设置"
            data-cursor="magnet"
            onClick={() =>
              inspector.current.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
            }
          >
            <StudioIcon name="params" />
          </button>
          <button
            type="button"
            className="rail-btn"
            id="rail-import"
            data-tip="导入照片"
            aria-label="导入照片"
            data-cursor="magnet"
            onClick={choosePhoto}
          >
            <StudioIcon name="import" />
          </button>
          <button
            type="button"
            className={'rail-btn' + (inspect ? ' active' : '')}
            id="rail-3d"
            data-tip="3D 实体检视"
            aria-label="3D 实体检视"
            aria-pressed={inspect}
            data-cursor="magnet"
            onClick={toggleInspect}
          >
            <StudioIcon name="inspect" />
          </button>
          <button
            type="button"
            className="rail-btn"
            id="rail-export"
            data-tip="导出成片"
            aria-label="导出成片"
            data-cursor="magnet"
            onClick={exportPhoto}
            disabled={!canExport}
          >
            <StudioIcon name="export" />
          </button>
        </nav>
        <section
          className="editor-stage-col"
          id="drop-zone"
          aria-label="画布预览"
          data-drag={dragging}
          onDragOver={event => {
            if (!event.dataTransfer.types.includes('Files')) return;
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false);
          }}
          onDrop={dropPhotos}
        >
          <CanvasPreview
            template={template}
            inspect={inspect}
            onSize={setSize}
            onImport={choosePhoto}
            onDemo={loadDemo}
            loadingDemo={loadingDemo}
          />
          <PhotoQueue label={template.queueLabel} onImport={choosePhoto} />
        </section>
        <ControlPanel template={template} panelRef={inspector} />
      </div>
      {showExport && (
        <ExportDialog
          template={template}
          onClose={() => setShowExport(false)}
          onSuccess={() => showToast('成片导出完成')}
        />
      )}
    </main>
  );
}
