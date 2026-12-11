import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import PrintPreview from '../../components/print/PrintPreview.jsx';
import { useEditor } from '../../context/EditorContext.jsx';
import { frameCallback } from '../../utils/frameCallback.js';
import {
  characterFont,
  dragSentence,
  firstHan,
  measureGlyph,
  period,
  sentenceBox,
  sentenceColor,
  sentenceUnits,
} from './characterLayout.js';
import styles from './SingleCharacter.module.css';

const handles = [
  ['left', '拖动左手柄拉伸字形宽度'],
  ['right', '拖动右手柄拉伸字形宽度'],
  ['top', '拖动上手柄拉伸字形高度'],
  ['bottom', '拖动下手柄拉伸字形高度'],
  ['both', '拖动自由拉伸字形'],
];
const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function readPixel(photo, context, clientX, clientY) {
  if (!photo?.naturalWidth || !context) return null;
  const rect = photo.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const x = Math.min(
    photo.naturalWidth - 1,
    Math.max(0, Math.floor(((clientX - rect.left) * photo.naturalWidth) / rect.width))
  );
  const y = Math.min(
    photo.naturalHeight - 1,
    Math.max(0, Math.floor(((clientY - rect.top) * photo.naturalHeight) / rect.height))
  );
  context.clearRect(0, 0, 1, 1);
  context.drawImage(photo, x, y, 1, 1, 0, 0, 1, 1);
  const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
  return alpha
    ? '#' + [red, green, blue].map(value => value.toString(16).padStart(2, '0')).join('')
    : null;
}

function movedPose(gesture, x, y) {
  return dragSentence(
    gesture.image,
    gesture.pose,
    gesture.box,
    gesture.handle,
    ((x - gesture.x) * gesture.image.width) / gesture.width,
    ((y - gesture.y) * gesture.image.height) / gesture.height
  );
}

function CharacterCanvas({ imageSrc, imageDimensions, settings, extractedColors, previewRef }) {
  const { dispatch } = useEditor();
  const photo = useRef(null);
  const gesture = useRef(null);
  const sampler = useRef(null);
  const [decoded, setDecoded] = useState(null);
  const [draft, setDraft] = useState(null);
  const [picking, setPicking] = useState(false);
  const [sample, setSample] = useState(null);
  const [clean, setClean] = useState(false);
  const [readyGlyph, setReadyGlyph] = useState(null);
  const image = imageDimensions || decoded || { width: 4, height: 3 };
  const pose = settings.characterPose;
  const glyph = firstHan(settings.character);
  const color = sentenceColor(settings, extractedColors);
  const box = sentenceBox(image, draft || pose);
  const metrics = useMemo(() => glyph && measureGlyph(glyph), [glyph, readyGlyph]);
  const moveFrame = useMemo(
    () => frameCallback((active, x, y) => setDraft(movedPose(active, x, y))),
    []
  );
  const colorFrame = useMemo(
    () =>
      frameCallback((x, y) => {
        const picked = readPixel(photo.current, sampler.current, x, y);
        setSample(picked);
      }),
    []
  );

  useEffect(() => {
    if (!glyph || !document.fonts) return;
    let current = true;
    document.fonts
      .load(characterFont, glyph)
      .then(() => {
        if (current) setReadyGlyph(glyph);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [glyph]);

  useEffect(
    () => () => {
      moveFrame.cancel();
      colorFrame.cancel();
    },
    [moveFrame, colorFrame]
  );

  useEffect(() => {
    if (!picking) return;
    function cancel(event) {
      if (event.key === 'Escape') setPicking(false);
    }
    window.addEventListener('keydown', cancel);
    return () => {
      window.removeEventListener('keydown', cancel);
      colorFrame.cancel();
    };
  }, [picking, colorFrame]);

  function update(key, value) {
    dispatch({ type: 'UPDATE_SETTING', payload: { key, value } });
  }

  function startPicking() {
    if (picking) {
      setPicking(false);
      return;
    }
    if (!sampler.current) {
      const pixel = document.createElement('canvas');
      pixel.width = pixel.height = 1;
      sampler.current = pixel.getContext('2d', { willReadFrequently: true });
    }
    setSample(null);
    setPicking(true);
  }

  function pick(event) {
    const rect = photo.current.getBoundingClientRect();
    const x = event.detail ? event.clientX : rect.left + rect.width / 2;
    const y = event.detail ? event.clientY : rect.top + rect.height / 2;
    const picked = readPixel(photo.current, sampler.current, x, y);
    if (!picked) return;
    update('characterColor', picked);
    setPicking(false);
  }

  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    const { width, height } = photo.current.getBoundingClientRect();
    if (!width || !height) return;
    gesture.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      width,
      height,
      image,
      pose,
      box,
      handle: event.target.closest('[data-handle]')?.dataset.handle || 'move',
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const active = gesture.current;
    if (active?.id !== event.pointerId) return;
    moveFrame(active, event.clientX, event.clientY);
  }

  function finish(event, commit) {
    const active = gesture.current;
    if (active?.id !== event.pointerId) return;
    gesture.current = null;
    moveFrame.cancel();
    setDraft(null);
    if (commit && (event.clientX !== active.x || event.clientY !== active.y)) {
      update('characterPose', movedPose(active, event.clientX, event.clientY));
    }
  }

  function nudge(event) {
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = event.shiftKey ? 0.05 : 0.01;
    const [x, y] = direction;
    update(
      'characterPose',
      dragSentence(image, pose, box, 'move', x * step * image.width, y * step * image.height)
    );
  }

  return (
    <section className={styles.editor} aria-label="单字句画布">
      <div className={styles.tools} role="group" aria-label="单字句画布工具">
        <button className="seg-btn" type="button" aria-pressed={picking} onClick={startPicking}>
          {picking ? '取消取色' : '吸管取色'}
        </button>
        <button
          className="seg-btn"
          type="button"
          aria-pressed={clean}
          onClick={() => setClean(!clean)}
        >
          净预览
        </button>
        {picking && (
          <span className={styles.pickTip}>
            <i style={{ backgroundColor: sample || color }} aria-hidden="true" />
            点照片取色
            {sample && <span className="tabular-nums">{sample.toUpperCase()}</span>}
          </span>
        )}
      </div>
      <div className={styles.workspace} data-preview-bounds>
        <PrintPreview ref={previewRef} scene={{ ...image, items: [] }} className={styles.print}>
          {scale => (
            <>
              <img
                src={imageSrc}
                alt="用于单字句的照片"
                className={styles.photo}
                draggable={false}
                ref={photo}
                onLoad={event =>
                  setDecoded({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  })
                }
              />
              {glyph && (
                <div
                  className={styles.layer}
                  style={{
                    left: box.x * scale,
                    top: box.y * scale,
                    width: box.width * scale,
                    height: box.height * scale,
                    color,
                  }}
                  data-sentence-layer
                  data-editable={!picking && !clean}
                  onPointerDown={picking || clean ? undefined : start}
                  onPointerMove={move}
                  onPointerUp={event => finish(event, true)}
                  onPointerCancel={event => finish(event, false)}
                  onLostPointerCapture={event => finish(event, false)}
                >
                  <div
                    className={styles.sentence}
                    role="img"
                    aria-label={glyph + '。'}
                    style={{
                      width: sentenceUnits.width,
                      height: sentenceUnits.height,
                      transform: `scale(${(box.width * scale) / sentenceUnits.width}, ${(box.height * scale) / sentenceUnits.height})`,
                    }}
                  >
                    <span
                      className={styles.glyph}
                      aria-hidden="true"
                      style={{
                        font: characterFont,
                        lineHeight: '100px',
                        left: metrics.x,
                        top: metrics.y - metrics.baseline,
                      }}
                    >
                      {glyph}
                    </span>
                    <span
                      className={styles.period}
                      aria-hidden="true"
                      style={{
                        left: period.x - period.radius,
                        top: period.y - period.radius,
                        width: period.radius * 2,
                        height: period.radius * 2,
                        borderWidth: period.stroke,
                      }}
                    />
                  </div>
                  {!picking && !clean && (
                    <>
                      <button
                        type="button"
                        className={styles.move}
                        aria-label="移动字和句号"
                        onKeyDown={nudge}
                      />
                      {handles.map(([handle, label]) => (
                        <button
                          type="button"
                          className={styles.handle}
                          key={handle}
                          data-handle={handle}
                          aria-label={label}
                          title={label}
                          tabIndex={-1}
                        />
                      ))}
                    </>
                  )}
                </div>
              )}
              {picking && (
                <button
                  type="button"
                  className={styles.pickSurface}
                  aria-label="点击照片取色，回车取中心色"
                  onPointerMove={event => {
                    if (event.pointerType !== 'touch') colorFrame(event.clientX, event.clientY);
                  }}
                  onPointerLeave={() => {
                    colorFrame.cancel();
                    setSample(null);
                  }}
                  onClick={pick}
                />
              )}
            </>
          )}
        </PrintPreview>
      </div>
    </section>
  );
}

export default forwardRef(function SingleCharacter(props, ref) {
  return <CharacterCanvas key={props.imageSrc} {...props} previewRef={ref} />;
});
