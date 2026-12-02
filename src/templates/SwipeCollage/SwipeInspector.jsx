import { useRef, useState } from 'react';
import { useSwipeEditor } from './useSwipeEditor.js';
import { angleDegrees, clamp, initialPose, maxScale, minScale } from './swipeTransform.js';
import SwipeTextDialog from './SwipeTextDialog.jsx';
import styles from './SwipeCollageControls.module.css';

export default function SwipeInspector({ photo }) {
  const editor = useSwipeEditor();
  const [editing, setEditing] = useState(null);
  const group = useRef(null);
  const { selectedId: id, text, doc } = editor;
  const pose = { ...initialPose, ...(doc.poses[id] || (!text && photo?.swipePose)) };
  const zy = pose.zoomY ?? pose.zoom;
  const name = text ? '文字' : '照片';
  function set(patch) {
    editor.setPose(id, { ...pose, ...patch }, group.current);
  }
  function scaleX(value) {
    let x = Number(value) / 100;
    if (pose.locked) {
      const ratio = zy / pose.zoom;
      x = clamp(x, Math.max(minScale, minScale / ratio), Math.min(maxScale, maxScale / ratio));
      set({ zoom: x, zoomY: x * ratio });
    } else set({ zoom: x, zoomY: zy });
  }
  const sliderGroup = {
    onPointerDown: () => {
      group.current = Symbol();
    },
    onPointerUp: () => {
      group.current = null;
    },
    onPointerCancel: () => {
      group.current = null;
    },
    onBlur: () => {
      group.current = null;
    },
  };
  return (
    <>
      {doc.texts.length > 0 && (
        <label>
          文字图层
          <select
            aria-label="文字图层"
            value={text?.id || ''}
            onChange={e => editor.select(e.target.value)}
          >
            {!text && <option value="">选择文字图层</option>}
            {doc.texts.map((t, i) => (
              <option key={t.id} value={t.id}>
                {i + 1} · {t.value.slice(0, 36)}
              </option>
            ))}
          </select>
        </label>
      )}
      {id && (
        <fieldset className={styles.transform}>
          <legend>{name}变换</legend>
          {text && (
            <div className={styles.textActions}>
              <button onClick={() => setEditing(text)}>编辑文字</button>
              <button onClick={() => editor.removeText(id)}>删除文字</button>
            </div>
          )}
          <label>
            {pose.locked ? '等比缩放' : '宽度'} · {Math.round(100 * pose.zoom)}%
            <input
              aria-label={pose.locked ? '当前' + name + '缩放' : '当前' + name + '宽度'}
              type="range"
              min="5"
              max={Math.max(300, Math.ceil(pose.zoom * 100))}
              value={Math.round(pose.zoom * 100)}
              onChange={e => scaleX(e.target.value)}
              {...sliderGroup}
            />
          </label>
          {!pose.locked && (
            <label>
              高度 · {Math.round(zy * 100)}%
              <input
                aria-label={'当前' + name + '高度'}
                type="range"
                min="5"
                max={Math.max(300, Math.ceil(zy * 100))}
                value={Math.round(zy * 100)}
                onChange={e => set({ zoomY: Number(e.target.value) / 100 })}
                {...sliderGroup}
              />
            </label>
          )}
          <label>
            旋转 · {Math.round(pose.angle * 10) / 10}°
            <input
              aria-label={'当前' + name + '角度'}
              type="range"
              min="-180"
              max="180"
              step="1"
              value={pose.angle}
              onChange={e => set({ angle: angleDegrees(Number(e.target.value)) })}
              {...sliderGroup}
            />
          </label>
          <div className={styles.resetRow}>
            <small>拖角点缩放，拖圆柄旋转。按住 Shift 可按 15° 旋转。</small>
            <button onClick={() => editor.setPose(id, initialPose)}>复位当前{name}</button>
          </div>
        </fieldset>
      )}
      {editing && (
        <SwipeTextDialog
          initial={editing}
          adding={false}
          onSave={editor.saveText}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
