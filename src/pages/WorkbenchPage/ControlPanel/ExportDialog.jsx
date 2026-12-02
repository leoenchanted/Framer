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
        <h2 className={styles.title}>选择导出画质</h2>
        <p className={styles.subtitle}>Export Quality Selection</p>
        {multiple && (
          <label className={styles.scope}>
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
                className={styles.radioInput}
                type="radio"
                name="export-quality"
                checked={state.exportQuality === value}
                disabled={!!progress}
                onChange={() => dispatch({ type: 'SET_EXPORT_QUALITY', payload: value })}
              />
              <span>
                <strong className={styles.optionLabel}>
                  {label}
                  <span className={styles.format} aria-hidden="true">
                    .{template.pngOnly || value === 1 ? 'PNG' : 'JPEG'}
                  </span>
                </strong>
                <small className={styles.optionDesc}>
                  {template.pngOnly
                    ? ['原尺寸', '80% 尺寸', '50% 尺寸'][i]
                    : ['100% 无损输出', '90% 高质量', '75% 适合分享'][i]}
                </small>
              </span>
            </label>
          ))}
        </div>
        <small className={styles.summary}>
          {count > 1 ? count + ' 张成片将按顺序打包为 ZIP。' : '下载一张成片。'}
        </small>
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
