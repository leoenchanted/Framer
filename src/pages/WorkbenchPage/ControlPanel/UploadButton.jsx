import { useEffect, useRef, useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import { readExif } from '../../../utils/exifReader.js';
import { extractColorsFromImage } from '../../../utils/colorExtractor.js';
import { createBlobUrl, getImageDimensionsFromUrl } from '../../../utils/imageUtils.js';
import styles from './UploadButton.module.css';

function withTimeout(promise, timeoutMs) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      window.setTimeout(() => reject(new Error('Timed out')), timeoutMs);
    }),
  ]);
}

function loadImage(src, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let timeoutId;

    function cleanup() {
      window.clearTimeout(timeoutId);
      img.onload = null;
      img.onerror = null;
    }

    img.onload = () => {
      cleanup();
      resolve(img);
    };

    img.onerror = () => {
      cleanup();
      reject(new Error('Image decode failed'));
    };

    timeoutId = window.setTimeout(() => {
      cleanup();
      reject(new Error('Image decode timed out'));
    }, timeoutMs);

    img.src = src;
  });
}

function scrollPreviewIntoView() {
  if (typeof window === 'undefined' || window.innerWidth > 767) return;

  window.setTimeout(() => {
    document
      .querySelector('[data-canvas-preview]')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 120);
}

export default function UploadButton() {
  const { state, dispatch } = useEditor();
  const uploadRunRef = useRef(0);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const { imageBlobUrl } = state;

  useEffect(() => {
    if (imageBlobUrl) return;

    uploadRunRef.current += 1;
    setStatus('idle');
    setMessage('');
  }, [imageBlobUrl]);

  async function handleFile(file) {
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      setStatus('error');
      setMessage('请选择图片文件。');
      return;
    }

    const runId = uploadRunRef.current + 1;
    uploadRunRef.current = runId;
    const blobUrl = createBlobUrl(file);

    setStatus('processing');
    setMessage('预览已生成，正在读取尺寸和主色...');

    dispatch({
      type: 'UPLOAD_IMAGE',
      payload: { file, blobUrl },
    });
    scrollPreviewIntoView();

    getImageDimensionsFromUrl(blobUrl, 12000)
      .then((dimensions) => {
        if (uploadRunRef.current !== runId) return;
        dispatch({ type: 'SET_IMAGE_DIMENSIONS', payload: dimensions });
        setStatus('ready');
        setMessage('预览已生成。');
      })
      .catch(() => {
        if (uploadRunRef.current !== runId) return;
        setStatus('error');
        setMessage('当前图片格式暂不支持预览，请在手机相册导出为 JPG/PNG 后再上传。');
        dispatch({ type: 'RESET_IMAGE' });
      });

    withTimeout(readExif(file), 5000)
      .then((exifText) => {
        if (uploadRunRef.current !== runId || !exifText) return;
        dispatch({ type: 'SET_IMAGE_METADATA_TEXT', payload: exifText });
      })
      .catch(() => {
        // EXIF is optional and should never block preview.
      });

    loadImage(blobUrl)
      .then((img) => extractColorsFromImage(img, 5))
      .then((colors) => {
        if (uploadRunRef.current !== runId) return;
        dispatch({ type: 'SET_EXTRACTED_COLORS', payload: colors });
      })
      .catch(() => {
        // Color extraction is best-effort and should never block preview.
      });
  }

  async function handleChange(e) {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await handleFile(file);
      } catch {
        setStatus('error');
        setMessage('上传失败，请重新选择一张图片。');
      }
    }
    e.target.value = '';
  }

  return (
    <>
      <label className={styles.trigger} htmlFor="image-upload">
        📂 上传摄影原图
        <input
          id="image-upload"
          type="file"
          accept="image/*"
          onChange={handleChange}
        />
      </label>
      {message && (
        <div
          className={status === 'error' ? styles.error : styles.status}
          role={status === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {message}
        </div>
      )}
    </>
  );
}
