import { useRef } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import { readExif } from '../../../utils/exifReader.js';
import { extractColorsFromImage } from '../../../utils/colorExtractor.js';
import { getImageDimensions, createBlobUrl } from '../../../utils/imageUtils.js';
import styles from './UploadButton.module.css';

export default function UploadButton() {
  const { dispatch } = useEditor();
  const inputRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;

    const dimensions = await getImageDimensions(file);
    const blobUrl = createBlobUrl(file);
    const exifText = await readExif(file);

    dispatch({
      type: 'UPLOAD_IMAGE',
      payload: { file, blobUrl, dimensions, exifText },
    });

    const img = new Image();
    img.onload = async () => {
      try {
        const colors = await extractColorsFromImage(img, 5);
        dispatch({ type: 'SET_EXTRACTED_COLORS', payload: colors });
      } catch {
        // color extraction is best-effort
      }
    };
    img.src = blobUrl;
  }

  return (
    <>
      <label className={styles.trigger} htmlFor="image-upload">
        📂 上传摄影原图
        <input
          id="image-upload"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            if (e.target.files[0]) handleFile(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </label>
    </>
  );
}
