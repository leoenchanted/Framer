import { useEffect, useRef, useState } from 'react';
import { useOptics } from '../components/optics/OpticalStudio.jsx';
import { useEditor } from '../context/EditorContext.jsx';
import { createBlobUrl } from '../utils/imageUtils.js';

const samples = [
  ['autumn', '秋山暮色'],
  ['mist', '静湖晨雾'],
  ['canyon', '峡谷光影'],
  ['coast', '海岸暮蓝'],
];

export function usePhotoImport(template) {
  const { state, dispatch } = useEditor();
  const { showToast } = useOptics();
  const pending = useRef(null);
  const [loadingDemo, setLoadingDemo] = useState(false);
  useEffect(() => () => pending.current?.abort(), []);

  function addFiles(selection, sample = false) {
    pending.current?.abort();
    setLoadingDemo(false);
    const valid = [],
      errors = [];
    for (const file of selection) {
      if (!file.type || file.type.startsWith('image/')) valid.push(file);
      else errors.push(file.name + ' 不是图片文件。');
    }
    const photos = (template.batch ? valid : valid.slice(0, 1)).map(file => {
      const url = createBlobUrl(file);
      return { id: url, file, url, ready: false, colors: [], edits: {} };
    });
    if (!photos.length) {
      if (errors.length) dispatch({ type: 'IMPORT_ERRORS', payload: errors });
      return;
    }
    dispatch({ type: 'UPLOAD_IMAGE', payload: { photos, append: template.batch, errors } });
    if (
      sample &&
      template.id === 'palette-card' &&
      !state.photos.length &&
      !state.settings.cardTitle
    ) {
      dispatch({ type: 'UPDATE_SETTING', payload: { key: 'cardTitle', value: samples[0][1] } });
      dispatch({ type: 'UPDATE_SETTING', payload: { key: 'fontPreset', value: 'serifCn' } });
    }
    showToast(sample ? `已载入 ${photos.length} 张示例摄影作品` : `已导入 ${photos.length} 张照片`);
  }

  async function loadDemo() {
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    setLoadingDemo(true);
    try {
      const files = await Promise.all(
        (template.batch ? samples : samples.slice(0, 1)).map(async ([key, name]) => {
          const response = await fetch(`/studio/sample-${key}.jpg`, { signal: request.signal });
          if (!response.ok) throw new Error('Sample unavailable');
          return new File([await response.blob()], name + '.jpg', { type: 'image/jpeg' });
        })
      );
      if (!request.signal.aborted) addFiles(files, true);
    } catch {
      if (!request.signal.aborted) {
        setLoadingDemo(false);
        dispatch({ type: 'IMPORT_ERRORS', payload: ['示例照片读取失败，请重试。'] });
      }
    }
  }

  return { addFiles, loadDemo, loadingDemo };
}
