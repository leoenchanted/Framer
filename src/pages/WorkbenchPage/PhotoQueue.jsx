import { useEditor } from '../../context/EditorContext.jsx';

const queueType = 'application/x-framekit-photo';

export default function PhotoQueue({ label, multiple, onImport }) {
  const { state, dispatch } = useEditor();
  const { photos, activeId, errors } = state;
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
      <section className="photo-queue-bar" id="photo-queue-bar" aria-label={label || '照片队列'}>
        <button
          type="button"
          className="queue-add-btn"
          id="queue-add-btn"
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
