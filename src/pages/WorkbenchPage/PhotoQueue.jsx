import { useLayoutEffect, useRef } from 'react';
import { useEditor } from '../../context/EditorContext.jsx';

const queueType = 'application/x-framekit-photo';

export default function PhotoQueue({ label, onImport }) {
  const { state, dispatch } = useEditor();
  const { photos, activeId, errors } = state;
  const multiple = photos.length > 1;
  const queue = useRef(null);
  const add = useRef(null);
  const active = useRef(null);
  useLayoutEffect(() => {
    if (!active.current) return;
    const bar = queue.current.getBoundingClientRect();
    const item = active.current.getBoundingClientRect();
    const left = add.current.getBoundingClientRect().right + 10;
    const right = bar.right - 8;
    queue.current.scrollLeft += Math.min(0, item.left - left) + Math.max(0, item.right - right);
  }, [activeId]);
  function select(id) {
    dispatch({ type: 'SELECT_PHOTO', payload: id });
  }
  function move(id, to) {
    dispatch({ type: 'MOVE_PHOTO', payload: { id, to } });
  }
  return (
    <div className="workspace-queue">
      {errors.length > 0 && (
        <div className="queue-error" role="alert">
          {errors.join(' ')}
        </div>
      )}
      <section
        className="photo-queue-bar"
        id="photo-queue-bar"
        aria-label={label || '照片队列'}
        ref={queue}
      >
        <button
          type="button"
          className="queue-add-btn"
          id="queue-add-btn"
          ref={add}
          data-cursor="magnet"
          onClick={onImport}
          aria-label="添加照片"
        >
          <span aria-hidden="true">+</span>
          <span>添加</span>
        </button>
        {photos.map((photo, i) => {
          const name = photo.file.name;
          return (
            <div
              key={photo.id}
              ref={photo.id === activeId ? active : null}
              className={'queue-item' + (photo.id === activeId ? ' active' : '')}
              onDragOver={event => {
                if (event.dataTransfer.types.includes(queueType)) event.preventDefault();
              }}
              onDrop={event => {
                const id = event.dataTransfer.getData(queueType);
                if (!id) return;
                event.preventDefault();
                event.stopPropagation();
                move(id, i);
              }}
            >
              <button
                className="queue-photo"
                type="button"
                draggable={multiple}
                title={name}
                aria-label={`选择第 ${i + 1} 张 ${name}`}
                aria-pressed={photo.id === activeId}
                onClick={() => select(photo.id)}
                onDragStart={event => event.dataTransfer.setData(queueType, photo.id)}
              >
                {(photo.thumbnail || photo.id === activeId) && (
                  <img src={photo.thumbnail || photo.url} alt="" draggable={false} />
                )}
                {!photo.ready && <span className="queue-pending" aria-label="正在读取照片…" />}
              </button>
              <div className="queue-item-actions">
                {multiple && (
                  <button
                    className="q-mini-btn"
                    type="button"
                    disabled={i <= 0}
                    aria-label={'前移 ' + name}
                    onClick={() => move(photo.id, i - 1)}
                  >
                    ‹
                  </button>
                )}
                <button
                  className="q-mini-btn"
                  type="button"
                  aria-label={'移除 ' + name}
                  onClick={() => dispatch({ type: 'REMOVE_PHOTO', payload: { id: photo.id } })}
                >
                  ✕
                </button>
                {multiple && (
                  <button
                    className="q-mini-btn"
                    type="button"
                    disabled={i >= photos.length - 1}
                    aria-label={'后移 ' + name}
                    onClick={() => move(photo.id, i + 1)}
                  >
                    ›
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
