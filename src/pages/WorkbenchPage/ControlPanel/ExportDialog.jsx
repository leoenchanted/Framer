import { useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import Dialog from '../../../components/ui/Dialog.jsx';
import { exportOutputs, useExport } from '../../../hooks/useExport.js';

const qualities = [
  [1, '原始画质', 'PNG · 100%'],
  [0.9, '高清画质', 'JPEG 90% · 80% 尺寸', 'PNG · 80% 尺寸'],
  [0.75, '标准画质', 'JPEG 75% · 50% 尺寸', 'PNG · 50% 尺寸'],
];

export default function ExportDialog({ onClose, onSuccess, template }) {
  const { state, dispatch } = useEditor();
  const { executeExport, progress, error, clearError } = useExport(template);
  const [scope, setScope] = useState('all');
  const [selected, setSelected] = useState(() => new Set());
  const outputs = exportOutputs(template, state);
  const multiple = outputs.length > 1;
  const choosing = multiple && scope === 'selected';
  let selection = outputs;
  if (choosing) selection = outputs.filter(output => selected.has(output.id));
  if (multiple && scope === 'current')
    selection = outputs.filter(output => output.id === state.activeId);
  const count = selection.length;
  const pending = selection.some(output => !output.ready);
  const readyOutputs = outputs.filter(output => output.ready);
  const allChecked =
    readyOutputs.length > 0 && readyOutputs.every(output => selected.has(output.id));

  async function save() {
    if (await executeExport(state.exportQuality, selection)) {
      onSuccess();
      onClose();
    }
  }

  function toggleOutput(id, checked) {
    setSelected(previous => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function close() {
    if (progress) return;
    clearError();
    onClose();
  }

  return (
    <Dialog open onClose={close} label="导出成片">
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
            value={scope}
            disabled={Boolean(progress)}
            onChange={event => {
              clearError();
              setScope(event.target.value);
            }}
          >
            <option value="all">全部成片（{outputs.length} 张）</option>
            <option value="selected">选择成片</option>
            {!template.collection && <option value="current">当前照片</option>}
          </select>
        </label>
      )}
      {choosing && (
        <fieldset className="export-picker" disabled={Boolean(progress)}>
          <legend className="visually-hidden">勾选要导出的成片</legend>
          <div className="export-picker-head">
            <span>
              已选 {count} / {outputs.length}
            </span>
            <button
              className="seg-btn"
              type="button"
              disabled={!readyOutputs.length}
              onClick={() =>
                setSelected(new Set(allChecked ? [] : readyOutputs.map(output => output.id)))
              }
            >
              {allChecked ? '清空' : '全选'}
            </button>
          </div>
          <div className="export-picker-list">
            {outputs.map(output => (
              <label className="export-picker-row" key={output.id}>
                <input
                  type="checkbox"
                  checked={selected.has(output.id)}
                  disabled={!output.ready}
                  onChange={event => toggleOutput(output.id, event.target.checked)}
                />
                {output.photo?.thumbnail && <img src={output.photo.thumbnail} alt="" />}
                <span className="export-picker-name" title={output.label}>
                  {output.label}
                </span>
                {!output.ready && <span className="export-picker-status">读取中</span>}
              </label>
            ))}
          </div>
        </fieldset>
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
      <p id="export-extra-info" className="export-extra" aria-live="polite">
        {!count
          ? '请勾选要导出的成片。'
          : pending
            ? '所选照片正在读取，请稍候。'
            : count > 1
              ? `将按顺序导出 ${count} 张成片并打包为 ZIP。`
              : '将下载 1 张成片。'}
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
        disabled={Boolean(progress) || !count || pending}
      >
        {progress || '开始导出'}
      </button>
    </Dialog>
  );
}
