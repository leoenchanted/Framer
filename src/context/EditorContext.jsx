import { createContext, useContext, useEffect, useReducer } from 'react';
import { revokeBlobUrl } from '../utils/imageUtils.js';
import { getReadableTextColor } from '../utils/colorContrast.js';

const EditorContext = createContext(null);

const initialState = {
  currentTemplateId: null,
  imageBlob: null,
  imageBlobUrl: null,
  imageDimensions: null,
  settings: {},
  extractedColors: [],
  exportQuality: 1.0,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SELECT_TEMPLATE': {
      const { templateId, defaultSettings } = action.payload;
      return {
        ...state,
        currentTemplateId: templateId,
        imageBlob: null,
        imageBlobUrl: null,
        imageDimensions: null,
        extractedColors: [],
        exportQuality: 1.0,
        settings: { ...defaultSettings },
      };
    }
    case 'UPLOAD_IMAGE': {
      const { file, blobUrl } = action.payload;
      return {
        ...state,
        imageBlob: file,
        imageBlobUrl: blobUrl,
        imageDimensions: null,
        extractedColors: [],
      };
    }
    case 'SET_IMAGE_DIMENSIONS': {
      return {
        ...state,
        imageDimensions: action.payload,
      };
    }
    case 'SET_IMAGE_METADATA_TEXT': {
      const text = action.payload;
      if (!text) return state;
      return {
        ...state,
        settings: {
          ...state.settings,
          textContent: state.settings.textContent || text,
        },
      };
    }
    case 'UPDATE_SETTING': {
      const { key, value } = action.payload;
      return {
        ...state,
        settings: { ...state.settings, [key]: value },
      };
    }
    case 'SET_EXTRACTED_COLORS': {
      const colors = action.payload;
      const primaryColor = colors?.[0];
      const shouldAutoApplyPalette =
        state.currentTemplateId === 'palette-card' &&
        primaryColor &&
        state.settings.paletteColorMode !== 'custom';

      if (!shouldAutoApplyPalette) {
        return { ...state, extractedColors: colors };
      }

      return {
        ...state,
        extractedColors: colors,
        settings: {
          ...state.settings,
          paletteColor: primaryColor,
          paletteColorMode: 'auto',
          cardTextColor:
            state.settings.cardTextColorMode === 'custom'
              ? state.settings.cardTextColor
              : getReadableTextColor(primaryColor),
        },
      };
    }
    case 'SET_EXPORT_QUALITY': {
      return { ...state, exportQuality: action.payload };
    }
    case 'RESET_IMAGE': {
      return {
        ...state,
        imageBlob: null,
        imageBlobUrl: null,
        imageDimensions: null,
        extractedColors: [],
        settings: { ...state.settings, textContent: '' },
      };
    }
    default:
      return state;
  }
}

export function EditorProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    return () => {
      revokeBlobUrl(state.imageBlobUrl);
    };
  }, [state.imageBlobUrl]);

  return (
    <EditorContext.Provider value={{ state, dispatch }}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const ctx = useContext(EditorContext);
  if (!ctx) throw new Error('useEditor must be used within EditorProvider');
  return ctx;
}
