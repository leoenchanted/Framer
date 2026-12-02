import { useState } from 'react';
import Dialog from '../../components/ui/Dialog.jsx';
import { fonts } from './swipeArtwork.js';
import styles from './SwipeCollageControls.module.css';

export default function SwipeTextDialog({ initial, adding, onSave, onClose }) {
  const [draft, setDraft] = useState(initial);
  function change(key, value) {
    setDraft(previous => ({ ...previous, [key]: value }));
  }
  function save() {
    if (draft.value.trim()) {
      onSave(draft);
      onClose();
    }
  }
  return (
    <Dialog open onClose={onClose} label={adding ? '添加文字' : '编辑文字'}>
      <form
        className={styles.textForm}
        onSubmit={e => {
          e.preventDefault();
          save();
        }}
      >
        <h2>{adding ? '添加文字' : '编辑文字'}</h2>
        <label>
          文字内容
          <textarea
            data-initial-focus
            aria-label="文字内容"
            value={draft.value}
            maxLength={1500}
            rows={4}
            placeholder="输入文字，回车换行"
            style={{ fontFamily: fonts[draft.family] }}
            onChange={e => change('value', e.target.value)}
            onKeyDown={e => {
              if (!e.nativeEvent.isComposing && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                save();
              }
            }}
          />
        </label>
        <div className={styles.fontRow}>
          <label>
            字体
            <select
              aria-label="字体"
              value={draft.family}
              onChange={e => change('family', e.target.value)}
            >
              <option value="sans">无衬线 · Arial</option>
              <option value="serif">衬线 · Georgia</option>
            </select>
          </label>
          <label>
            文字颜色
            <input
              type="color"
              value={draft.color}
              onChange={e => change('color', e.target.value)}
            />
          </label>
        </div>
        <label>
          字号 · {draft.size} px
          <input
            aria-label="文字字号"
            type="range"
            min={20}
            max={300}
            value={draft.size}
            onChange={e => change('size', Number(e.target.value))}
          />
        </label>
        <fieldset>
          <legend>多行对齐</legend>
          <div className={styles.segment}>
            {[
              ['left', '左对齐'],
              ['center', '居中'],
              ['right', '右对齐'],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={value === draft.align}
                onClick={() => change('align', value)}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className={styles.dialogActions}>
          <button type="button" onClick={onClose}>
            取消
          </button>
          <button type="submit" disabled={!draft.value.trim()}>
            {adding ? '加入画布' : '保存文字'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
