import { createContext, useContext, useReducer } from 'react';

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
        settings: { ...defaultSettings },
      };
    }
    case 'UPLOAD_IMAGE': {
      const { file, blobUrl, dimensions, exifText } = action.payload;
      return {
        ...state,
        imageBlob: file,
        imageBlobUrl: blobUrl,
        imageDimensions: dimensions,
        settings: {
          ...state.settings,
          textContent: exifText || state.settings.textContent || '',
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
      return { ...state, extractedColors: action.payload };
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
