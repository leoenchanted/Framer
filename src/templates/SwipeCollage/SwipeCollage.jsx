import { forwardRef, useEffect, useRef, useState } from 'react';
import { useEditor } from '../../context/EditorContext.jsx';
import PrintPreview from '../../components/print/PrintPreview.jsx';
import { getReadableTextColor } from '../../utils/colorContrast.js';
import { buildSpread, viewSpread } from './swipeLayout.js';
import { positionPose, resizePose, angleDegrees } from './swipeTransform.js';
import { textDefaults } from './swipeArtwork.js';
import { useSwipeEditor } from './useSwipeEditor.js';
import SwipeTextDialog from './SwipeTextDialog.jsx';
import styles from './SwipeCollage.module.css';

const handles = [
  [-1, -1, '左上'],
  [1, -1, '右上'],
  [1, 1, '右下'],
  [-1, 1, '左下'],
  [-1, 0, '左侧'],
  [1, 0, '右侧'],
  [0, -1, '上侧'],
  [0, 1, '下侧'],
];

function layerStyle(layer, scene) {
  return {
    left: (layer.x / scene.width) * 100 + '%',
    top: (layer.y / scene.height) * 100 + '%',
    width: (layer.w / scene.width) * 100 + '%',
    height: (layer.h / scene.height) * 100 + '%',
    transform: 'rotate(' + layer.rotate + 'deg)',
  };
}

export default forwardRef(function SwipeCollage({ settings, photos }, ref) {
  const { dispatch } = useEditor();
  const editor = useSwipeEditor();
  const drag = useRef(null);
  const surface = useRef(null);
  const [draft, setDraft] = useState(null);
  const [textDialog, setTextDialog] = useState(null);
  const [clean, setClean] = useState(false);
  const overview = settings.view !== 'page';
  const spread = buildSpread(photos, settings, draft);
  const scene = viewSpread(spread, overview ? null : settings.currentPage);
  const selected = scene.items.find(item => item.id === editor.selectedId);
  const active = spread.layers.find(item => item.id === editor.selectedId);
  const previewScene = overview
    ? {
        ...scene,
        items: scene.items.map(layer =>
          layer.src ? { ...layer, src: layer.thumbnail || layer.src } : layer
        ),
      }
    : scene;

  useEffect(() => {
    function shortcut(e) {
      if (
        document.querySelector('[aria-modal="true"]') ||
        e.target.closest?.('input, textarea, select, [contenteditable="true"]') ||
        drag.current
      )
        return;
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) editor.redo();
      else editor.undo();
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [editor.undo, editor.redo]);

  function start(e, layer, mode, hx = 0, hy = 0) {
    if (!e.isPrimary || e.button !== 0) return;
    const rect = surface.current.getBoundingClientRect();
    const scale = rect.width / scene.width;
    const centerX = rect.left + (layer.cx - scene.offset) * scale,
      centerY = rect.top + layer.cy * scale;
    drag.current = {
      id: layer.id,
      layer,
      mode,
      hx,
      hy,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      scale,
      centerX,
      centerY,
      startAngle: Math.atan2(e.clientY - centerY, e.clientX - centerX),
    };
    surface.current.setPointerCapture(e.pointerId);
    editor.select(layer.id);
  }
  function move(e) {
    const g = drag.current;
    if (!g || g.pointerId !== e.pointerId) return;
    const dx = (e.clientX - g.startX) / g.scale,
      dy = (e.clientY - g.startY) / g.scale;
    if (!g.pose && Math.hypot(dx, dy) * g.scale < 1) return;
    if (g.mode === 'resize') g.pose = resizePose(g.layer, spread, g.hx, g.hy, dx, dy);
    else if (g.mode === 'rotate') {
      const radians = Math.atan2(e.clientY - g.centerY, e.clientX - g.centerX) - g.startAngle;
      const degrees = g.layer.rotate + (radians * 180) / Math.PI;
      g.pose = {
        ...g.layer.pose,
        angle: angleDegrees(
          e.shiftKey ? Math.round(degrees / 15) * 15 : Math.round(degrees * 10) / 10
        ),
      };
    } else g.pose = positionPose(g.layer, spread, g.layer.cx + dx, g.layer.cy + dy);
    setDraft({ id: g.id, pose: g.pose });
  }
  function finish(e, commit) {
    const g = drag.current;
    if (!g || g.pointerId !== e.pointerId) return;
    drag.current = null;
    if (commit && g.pose) editor.setPose(g.id, g.pose);
    setDraft(null);
  }
  function keyMove(e, layer) {
    const vectors = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const v = vectors[e.key];
    if (!v) return;
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    editor.setPose(
      layer.id,
      positionPose(layer, spread, layer.cx + step * v[0], layer.cy + step * v[1])
    );
  }
  function openPage(index) {
    dispatch({ type: 'UPDATE_SETTING', payload: { key: 'currentPage', value: index } });
    dispatch({ type: 'UPDATE_SETTING', payload: { key: 'view', value: 'page' } });
  }
  function openSpread() {
    dispatch({ type: 'UPDATE_SETTING', payload: { key: 'view', value: 'spread' } });
  }
  function newText() {
    setTextDialog({
      ...textDefaults,
      id: crypto.randomUUID?.() || 'text-' + Date.now() + '-' + Math.random(),
      anchorX: (scene.offset + scene.width / 2) / spread.width,
      anchorY: 0.5,
      color: photos.length ? '#ffffff' : getReadableTextColor(settings.canvasColor),
    });
  }
  return (
    <section className={styles.editor} aria-label="跨屏画布编辑器">
      <div className="stage-float-bar swipe-screen-picker" role="group" aria-label="分屏预览">
        <button
          type="button"
          className={'seg-btn' + (overview ? ' active' : '')}
          aria-pressed={overview}
          onClick={openSpread}
        >
          全画布
        </button>
        {Array.from({ length: Math.min(spread.count, 6) }, (_, index) => {
          const active = !overview && settings.currentPage === index;
          return (
            <button
              type="button"
              key={index}
              className={'seg-btn' + (active ? ' active' : '')}
              aria-pressed={active}
              onClick={() => openPage(index)}
            >
              第{index + 1}屏
            </button>
          );
        })}
        <button
          type="button"
          className={'seg-btn' + (clean ? ' active' : '')}
          aria-pressed={clean}
          onClick={() => setClean(!clean)}
        >
          净预览
        </button>
      </div>
      <div className={styles.toolbar} role="toolbar" aria-label="画布工具">
        <button onClick={newText}>
          <b aria-hidden="true">T</b> 添加文字
        </button>
        <button
          disabled={!active}
          aria-label="锁定宽高比"
          aria-pressed={Boolean(active?.pose.locked)}
          title={active?.pose.locked ? '解锁后可单独调整宽高' : '锁定当前宽高比'}
          onClick={() => editor.setPose(active.id, { ...active.pose, locked: !active.pose.locked })}
        >
          <i
            className={styles.lock}
            data-locked={Boolean(active?.pose.locked)}
            aria-hidden="true"
          />
          比例
        </button>
        <div className={styles.spacer} />
        <button
          className={styles.square}
          aria-label="撤销图层编辑"
          title="撤销图层编辑 (⌘/Ctrl Z)"
          disabled={!editor.canUndo}
          onClick={editor.undo}
        >
          ↶
        </button>
        <button
          className={styles.square}
          aria-label="重做图层编辑"
          title="重做图层编辑 (⌘/Ctrl Shift Z)"
          disabled={!editor.canRedo}
          onClick={editor.redo}
        >
          ↷
        </button>
      </div>
      <div className={styles.workspace}>
        <div className={styles.bounds} data-preview-bounds>
          <PrintPreview ref={ref} scene={previewScene} className={styles.sheet} outsideControls>
            {!clean && (
              <div
                className={styles.surface}
                ref={surface}
                onPointerMove={move}
                onPointerUp={e => finish(e, true)}
                onPointerCancel={e => finish(e, false)}
                onLostPointerCapture={e => finish(e, false)}
                onDoubleClick={e => {
                  const hit = document
                    .elementFromPoint(e.clientX, e.clientY)
                    ?.closest('[data-layer-id]');
                  const text = editor.doc.texts.find(t => t.id === hit?.dataset.layerId);
                  if (text) setTextDialog(text);
                }}
              >
                <div className={styles.hitArea}>
                  {scene.items.map(layer => (
                    <button
                      key={layer.id}
                      type="button"
                      data-layer-id={layer.id}
                      className={styles.layer}
                      style={layerStyle(layer, scene)}
                      aria-label={'移动' + (layer.kind === 'text' ? '文字 ' : '照片 ') + layer.name}
                      aria-pressed={editor.selectedId === layer.id}
                      onPointerDown={e => start(e, layer, 'move')}
                      onFocus={() => editor.select(layer.id)}
                      onClick={() => editor.select(layer.id)}
                      onKeyDown={e => keyMove(e, layer)}
                    />
                  ))}
                </div>
                {overview && (
                  <div
                    className={styles.guides}
                    style={{ gridTemplateColumns: 'repeat(' + spread.count + ',1fr)' }}
                  >
                    {Array.from({ length: spread.count }, (_, i) => (
                      <div key={i}>
                        <button
                          aria-label={'放大第 ' + (i + 1) + ' 屏'}
                          onClick={() => openPage(i)}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {selected && (
                  <div className={styles.selection} style={layerStyle(selected, scene)}>
                    {handles
                      .filter(([hx, hy]) => !selected.pose.locked || (hx && hy))
                      .map(([hx, hy, name]) => (
                        <button
                          key={name}
                          className={styles.handle}
                          aria-label={'拖动' + name + '调整大小'}
                          title={'拖动' + name + '调整大小'}
                          style={{
                            left: (hx + 1) * 50 + '%',
                            top: (hy + 1) * 50 + '%',
                            cursor:
                              hx === 0
                                ? 'ns-resize'
                                : hy === 0
                                  ? 'ew-resize'
                                  : hx === hy
                                    ? 'nwse-resize'
                                    : 'nesw-resize',
                          }}
                          onPointerDown={e => start(e, selected, 'resize', hx, hy)}
                        />
                      ))}
                    <button
                      className={styles.rotation}
                      aria-label="拖动旋转"
                      title="拖动旋转，按 Shift 吸附 15°"
                      onPointerDown={e => start(e, selected, 'rotate')}
                    >
                      ↻
                    </button>
                  </div>
                )}
              </div>
            )}
            {!spread.layers.length && !clean && (
              <button
                className={styles.emptyImport}
                onClick={() => document.getElementById('image-upload')?.click()}
              >
                ＋ 导入照片
              </button>
            )}
          </PrintPreview>
        </div>
      </div>
      {textDialog && (
        <SwipeTextDialog
          initial={textDialog}
          adding={!editor.doc.texts.some(t => t.id === textDialog.id)}
          onSave={t => {
            editor.saveText(t);
            setClean(false);
          }}
          onClose={() => setTextDialog(null)}
        />
      )}
    </section>
  );
});
