import { useEffect, useRef, useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import { createBlobUrl } from '../../../utils/imageUtils.js';
import styles from './UploadButton.module.css';

export default function UploadButton({ multiple, queueLabel = '照片队列', demoPhotos = ['lake'] }) {
  const { state, dispatch } = useEditor();
  const [loadingDemo, setLoadingDemo] = useState(false);
  const request = useRef(0);
  const [dragOver, setDragOver] = useState(false);
  const input = useRef(null);
  useEffect(
    () => () => {
      request.current++;
    },
    []
  );

  function addFiles(selection) {
    request.current++;
    setLoadingDemo(false);
    const files = Array.from(selection);
    const valid = files.filter(file => !file.type || file.type.startsWith('image/'));
    const errors = files
      .filter(file => !valid.includes(file))
      .map(file => file.name + ' 不是图片文件。');
    const photos = (multiple ? valid : valid.slice(0, 1)).map(file => {
      const url = createBlobUrl(file);
      return { id: url, file, url, ready: false, colors: [], edits: {} };
    });
    if (photos.length)
      dispatch({ type: 'UPLOAD_IMAGE', payload: { photos, append: multiple, errors } });
    else dispatch({ type: 'IMPORT_ERRORS', payload: errors });
  }

  async function loadDemo() {
    const version = ++request.current;
    setLoadingDemo(true);
    try {
      const files = await Promise.all(
        demoPhotos.map(async name => {
          const response = await fetch('/studio/' + name + '.jpg');
          if (!response.ok) throw new Error();
          return new File([await response.blob()], name + '.jpg', { type: 'image/jpeg' });
        })
      );
      if (request.current === version) addFiles(files);
    } catch {
      if (request.current === version) {
        setLoadingDemo(false);
        dispatch({ type: 'IMPORT_ERRORS', payload: ['示例照片读取失败，请重试。'] });
      }
    }
  }

  const { photos, activeId, errors } = state;
  const index = photos.findIndex(p => p.id === activeId);
  function move(to) {
    dispatch({ type: 'MOVE_PHOTO', payload: { id: activeId, to } });
  }
  return (
    <section className={styles.upload}>
      <input
        ref={input}
        id="image-upload"
        type="file"
        accept="image/*,.heic,.heif"
        multiple={multiple}
        hidden
        onChange={e => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        className={styles.trigger}
        data-drag={dragOver}
        onClick={() => input.current.click()}
        onDragOver={e => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <span className={styles.plus} aria-hidden="true">
          ＋
        </span>
        <span>
          <strong>{photos.length ? (multiple ? '追加照片' : '更换照片') : '导入照片'}</strong>
          <small>{multiple ? '支持多选或拖入照片' : '选择或拖入一张照片'}</small>
        </span>
      </button>
      {!photos.length && (
        <button type="button" className={styles.demo} disabled={loadingDemo} onClick={loadDemo}>
          {loadingDemo ? '正在载入…' : '用示例照片试做 →'}
        </button>
      )}
      {photos.length > 0 && (
        <>
          <div className={styles.summary}>
            <span>{queueLabel}</span>
            <span>
              {index + 1} / {photos.length}
            </span>
          </div>
          <div className={styles.queue}>
            {photos.map((p, i) => (
              <button
                type="button"
                key={p.id}
                aria-label={'选择第 ' + (i + 1) + ' 张 ' + p.file.name}
                aria-pressed={p.id === activeId}
                draggable
                onDragStart={e => e.dataTransfer.setData('text/plain', p.id)}
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault();
                  dispatch({
                    type: 'MOVE_PHOTO',
                    payload: { id: e.dataTransfer.getData('text/plain'), to: i },
                  });
                }}
                onClick={() => dispatch({ type: 'SELECT_PHOTO', payload: p.id })}
              >
                {(p.thumbnail || p.id === activeId) && (
                  <img src={p.thumbnail || p.url} alt="" loading="lazy" />
                )}
                <span>{String(i + 1).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
          <div className={styles.tools}>
            {multiple && (
              <>
                <button disabled={index < 1} onClick={() => move(index - 1)}>
                  ← 前移
                </button>
                <button disabled={index >= photos.length - 1} onClick={() => move(index + 1)}>
                  后移 →
                </button>
              </>
            )}
            <button onClick={() => dispatch({ type: 'REMOVE_PHOTO', payload: { id: activeId } })}>
              {state.activeOverlayId ? '移除当前照片' : '移除当前'}
            </button>
          </div>
          {photos.some(p => !p.ready) && <small role="status">正在读取照片…</small>}
        </>
      )}
      {errors.length > 0 && (
        <div role="alert" className={styles.error}>
          {errors.join(' ')}
        </div>
      )}
    </section>
  );
}
