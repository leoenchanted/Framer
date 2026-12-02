import { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { getReadableTextColor } from '../utils/colorContrast.js';
import { usePhotoProcessing } from '../hooks/usePhotoProcessing.js';
import { formatExif } from '../utils/exifReader.js';

const EditorContext = createContext(null);
const initial = {
  currentTemplateId: null,
  photos: [],
  errors: [],
  activeId: null,
  activeOverlayId: null,
  settings: {},
  exportQuality: 1,
};

function reducer(state, { type, payload }) {
  switch (type) {
    case 'SELECT_TEMPLATE':
      return {
        ...initial,
        currentTemplateId: payload.templateId,
        settings: { ...payload.defaultSettings },
      };
    case 'UPLOAD_IMAGE': {
      const photos = payload.append ? [...state.photos, ...payload.photos] : payload.photos;
      return {
        ...state,
        photos,
        errors: payload.errors,
        activeId: payload.photos[0].id,
        activeOverlayId: null,
      };
    }
    case 'IMPORT_ERRORS':
      return { ...state, errors: payload };
    case 'SELECT_PHOTO':
      return { ...state, activeId: payload, activeOverlayId: null };
    case 'SELECT_OVERLAY':
      return { ...state, activeOverlayId: payload };
    case 'PATCH_PHOTO':
      return {
        ...state,
        photos: state.photos.map(p => (p.id === payload.id ? { ...p, ...payload.patch } : p)),
      };
    case 'EDIT_METADATA':
      return {
        ...state,
        photos: state.photos.map(p =>
          p.id === state.activeId
            ? { ...p, edits: { ...p.edits, [payload.key]: payload.value } }
            : p
        ),
      };
    case 'REMOVE_PHOTO': {
      const { id, error } = payload;
      const index = state.photos.findIndex(p => p.id === id);
      if (index < 0) return state;
      const photos = state.photos.filter(p => p.id !== id);
      return {
        ...state,
        photos,
        errors: error ? [...state.errors, error] : state.errors,
        activeId:
          state.activeId === id ? photos[Math.min(index, photos.length - 1)]?.id : state.activeId,
      };
    }
    case 'MOVE_PHOTO': {
      const photos = [...state.photos];
      const from = photos.findIndex(p => p.id === payload.id);
      if (from < 0 || payload.to < 0 || payload.to >= photos.length) return state;
      photos.splice(payload.to, 0, photos.splice(from, 1)[0]);
      return { ...state, photos };
    }
    case 'UPDATE_SETTING':
      return {
        ...state,
        settings: {
          ...state.settings,
          [payload.key]:
            typeof payload.value === 'function'
              ? payload.value(state.settings[payload.key])
              : payload.value,
        },
      };
    case 'SET_EXPORT_QUALITY':
      return { ...state, exportQuality: payload };
    case 'RESET_IMAGE':
      return { ...state, photos: [], activeId: null };
    default:
      return state;
  }
}

export function photoSettings(base, photo, templateId) {
  const settings = { ...base };
  if (!photo) return settings;
  settings.textContent =
    photo.edits?.textContent ?? (settings.textContent || formatExif(photo.exif));
  if (
    templateId === 'palette-card' &&
    photo.colors?.length &&
    settings.paletteColorMode !== 'custom'
  ) {
    settings.paletteColor = photo.colors[0];
    if (settings.cardTextColorMode !== 'custom')
      settings.cardTextColor = getReadableTextColor(settings.paletteColor);
  }
  return settings;
}

export function EditorProvider({ children }) {
  const [store, dispatch] = useReducer(reducer, initial);
  usePhotoProcessing(store.photos, store.currentTemplateId, dispatch);
  const owned = useRef(new Set());
  useEffect(() => {
    const urls = new Set(store.photos.map(photo => photo.url));
    if (store.settings.customShell?.url) urls.add(store.settings.customShell.url);
    for (const url of owned.current) if (!urls.has(url)) URL.revokeObjectURL(url);
    owned.current = urls;
  }, [store.photos, store.settings.customShell]);
  useEffect(
    () => () => {
      for (const url of owned.current) URL.revokeObjectURL(url);
    },
    []
  );

  const photo = store.photos.find(p => p.id === store.activeId);
  const state = {
    ...store,
    photo,
    sharedSettings: store.settings,
    settings: photoSettings(store.settings, photo, store.currentTemplateId),
    imageBlob: photo?.file,
    imageBlobUrl: photo?.url,
    imageDimensions: photo?.dimensions,
    extractedColors: photo?.colors || [],
  };
  return <EditorContext.Provider value={{ state, dispatch }}>{children}</EditorContext.Provider>;
}

export function useEditor() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used within EditorProvider');
  return ctx;
}
