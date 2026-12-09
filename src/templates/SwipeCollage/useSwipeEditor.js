import { useCallback } from 'react';
import { useEditor } from '../../context/EditorContext.jsx';
import { changeArtwork, emptyArtwork, stepArtwork } from './swipeArtwork.js';

export function useSwipeEditor() {
  const { state, dispatch } = useEditor();
  const history = state.settings.artwork;
  const doc = history?.present || emptyArtwork;
  const text =
    doc.texts.find(item => item.id === state.activeOverlayId) ||
    (!state.activeId ? doc.texts.at(-1) : undefined);
  const selectedId = text?.id || state.activeId;
  const update = useCallback(
    value => {
      dispatch({ type: 'UPDATE_SETTING', payload: { key: 'artwork', value } });
    },
    [dispatch]
  );
  const undo = useCallback(() => update(previous => stepArtwork(previous, false)), [update]);
  const redo = useCallback(() => update(previous => stepArtwork(previous, true)), [update]);
  function edit(fn, group) {
    update(previous => changeArtwork(previous, fn, group));
  }
  function select(id) {
    dispatch({
      type: doc.texts.some(item => item.id === id) ? 'SELECT_OVERLAY' : 'SELECT_PHOTO',
      payload: id,
    });
  }
  function setPose(id, pose, group) {
    edit(current => ({ ...current, poses: { ...current.poses, [id]: pose } }), group);
  }
  function saveText(value) {
    edit(current => ({
      ...current,
      texts: current.texts.some(t => t.id === value.id)
        ? current.texts.map(t => (t.id === value.id ? value : t))
        : [...current.texts, value],
    }));
    dispatch({ type: 'SELECT_OVERLAY', payload: value.id });
  }
  function removeText(id) {
    edit(current => {
      const poses = { ...current.poses };
      delete poses[id];
      return { ...current, poses, texts: current.texts.filter(t => t.id !== id) };
    });
  }
  return {
    doc,
    text,
    selectedId,
    select,
    setPose,
    saveText,
    removeText,
    resetLayout: () => edit(current => (current === emptyArtwork ? current : emptyArtwork)),
    canUndo: Boolean(history?.past.length),
    canRedo: Boolean(history?.future.length),
    undo,
    redo,
  };
}
