import { useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import Dialog from '../../../components/ui/Dialog.jsx';
import { useExport } from '../../../hooks/useExport.js';

const qualities = [
  [1, '原始画质', 'PNG · 100%'],
  [0.9, '高清画质', 'JPEG 90% · 80% 尺寸', 'PNG · 80% 尺寸'],
  [0.75, '标准画质', 'JPEG 75% · 50% 尺寸', 'PNG · 50% 尺寸'],
];

export default function ExportDialog({ open, onClose, onSuccess, template }) {
  const { state, dispatch } = useEditor();
  const { executeExport, progress, error, clearError } = useExport(template);
  const [all, setAll] = useState(true);
  const multiple = !template.collection && state.photos.length > 1;
  const count =
    template.outputCount?.(state.photos, state.settings) || (all ? state.photos.length : 1);

  async function save() {
    if (await executeExport(state.exportQuality, all)) {
      onSuccess();
      onClose();
    }
  }

  function close() {
    if (progress) return;
    clearError();
    onClose();
  }

  return (
    <Dialog open={open} onClose={close} label="导出成片">
      <div className="modal-head">
        <h2 className="modal-title">导出成片</h2>
        <button
          className="modal-close"
          type="button"
          data-cursor="magnet"
          aria-label="关闭导出"
          onClick={close}
          disabled={Boolean(progress)}
        >
          ✕
        </button>
      </div>
      {multiple && (
        <label className="export-scope">
          导出范围
          <select
            className="field-select"
            value={all ? 'all' : 'one'}
            disabled={Boolean(progress)}
            onChange={event => setAll(event.target.value === 'all')}
          >
            <option value="all">全部 {state.photos.length} 张</option>
            <option value="one">当前照片</option>
          </select>
        </label>
      )}
      <div id="export-quality-list" className="export-quality-list">
        {qualities.map(([value, label, caption, pngCaption]) => (
          <label
            key={value}
            className={'seg-btn export-quality' + (state.exportQuality === value ? ' active' : '')}
            data-cursor="magnet"
          >
            <input
              className="visually-hidden"
              type="radio"
              name="export-quality"
              disabled={Boolean(progress)}
              checked={state.exportQuality === value}
              aria-label={label}
              onChange={() => dispatch({ type: 'SET_EXPORT_QUALITY', payload: value })}
            />
            <span>{label}</span>
            <span className="tabular-nums">
              {template.pngOnly && pngCaption ? pngCaption : caption}
            </span>
          </label>
        ))}
      </div>
      <p id="export-extra-info" className="export-extra">
        {count > 1
          ? `将按顺序导出 ${count} 张成片并打包为 ZIP。`
          : '将在浏览器本地以原生画布分辨率渲染导出。'}
      </p>
      {error && (
        <p className="export-error" role="alert">
          {error}
        </p>
      )}
      <button
        id="export-confirm-btn"
        className="btn-primary catalog-info-open"
        type="button"
        data-cursor="magnet"
        onClick={save}
        disabled={Boolean(progress)}
      >
        {progress || '开始导出'}
      </button>
    </Dialog>
  );
}
