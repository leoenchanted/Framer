import { useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import Dialog from '../../../components/ui/Dialog.jsx';
import Button from '../../../components/ui/Button.jsx';
import { useExport } from '../../../hooks/useExport.js';
import styles from './ExportDialog.module.css';

const QUALITY_OPTIONS = [
  { label: '原始画质', value: 1.0, format: 'PNG', desc: '100% 无损输出' },
  { label: '高清画质', value: 0.9, format: 'JPEG', desc: '90% 高质量' },
  { label: '标准画质', value: 0.75, format: 'JPEG', desc: '75% 适合分享' },
];

export default function ExportDialog({ open, onClose }) {
  const { dispatch } = useEditor();
  const { executeExport, isExporting } = useExport();
  const [selected, setSelected] = useState(QUALITY_OPTIONS[0]);

  async function handleExport() {
    dispatch({ type: 'SET_EXPORT_QUALITY', payload: selected.value });
    await executeExport(selected.value);
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose}>
      <div className={styles.wrapper}>
        <h3 className={styles.title}>选择导出画质</h3>
        <p className={styles.subtitle}>Export Quality Selection</p>

        <div className={styles.options}>
          {QUALITY_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`${styles.option} ${selected.value === opt.value ? styles.selected : ''}`}
              onClick={() => setSelected(opt)}
            >
              <div className={styles.radio}>
                {selected.value === opt.value && <div className={styles.radioDot} />}
              </div>
              <div>
                <div className={styles.optionLabel}>
                  {opt.label} <span className={styles.format}>.{opt.format}</span>
                </div>
                <div className={styles.optionDesc}>{opt.desc}</div>
              </div>
            </label>
          ))}
        </div>

        <div className={styles.actions}>
          <Button variant="default" onClick={onClose}>
            取消
          </Button>
          <Button variant="dark" onClick={handleExport} disabled={isExporting}>
            {isExporting ? '渲染中...' : '确认导出'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
