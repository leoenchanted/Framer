import { useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import Dialog from '../../../components/ui/Dialog.jsx';
import Button from '../../../components/ui/Button.jsx';
import { useExport } from '../../../hooks/useExport.js';
import styles from './ExportDialog.module.css';

const qualities = [
  [1, '原始画质'],
  [0.9, '高清画质'],
  [0.75, '标准画质'],
];
export default function ExportDialog({ open, onClose, template }) {
  const { state, dispatch } = useEditor();
  const { executeExport, progress, error, clearError } = useExport(template);
  const [all, setAll] = useState(true);
  const multiple = !template.collection && state.photos.length > 1;
  const count =
    template.outputCount?.(state.photos, state.settings) || (all ? state.photos.length : 1);
  async function save() {
    if (await executeExport(state.exportQuality, all)) onClose();
  }
  function close() {
    if (!progress) {
      clearError();
      onClose();
    }
  }
  return (
    <Dialog open={open} onClose={close} label="导出成片">
      <div className={styles.wrapper}>
        <h2 className={styles.title}>导出成片</h2>
        {multiple && (
          <label>
            导出范围{' '}
            <select
              value={all ? 'all' : 'one'}
              disabled={!!progress}
              onChange={e => setAll(e.target.value === 'all')}
            >
              <option value="all">全部 {state.photos.length} 张</option>
              <option value="one">当前照片</option>
            </select>
          </label>
        )}
        <div className={styles.options}>
          {qualities.map(([value, label], i) => (
            <label
              key={value}
              className={
                styles.option + ' ' + (state.exportQuality === value ? styles.selected : '')
              }
            >
              <input
                type="radio"
                name="export-quality"
                checked={state.exportQuality === value}
                disabled={!!progress}
                onChange={() => dispatch({ type: 'SET_EXPORT_QUALITY', payload: value })}
              />
              <span>
                <strong>{label}</strong>
                <small className={styles.optionDesc}>
                  {template.pngOnly
                    ? ['PNG · 原尺寸', 'PNG · 80% 尺寸', 'PNG · 50% 尺寸'][i]
                    : ['PNG · 无损', 'JPEG · 90% 画质', 'JPEG · 75% 画质'][i]}
                </small>
              </span>
            </label>
          ))}
        </div>
        <small>{count > 1 ? count + ' 张成片将按顺序打包为 ZIP。' : '下载一张成片。'}</small>
        {error && <p role="alert">{error}</p>}
        <div className={styles.actions}>
          <Button onClick={close} disabled={!!progress}>
            取消
          </Button>
          <Button variant="dark" onClick={save} disabled={!!progress}>
            {progress || (count > 1 ? '下载 ZIP' : '确认导出')}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
