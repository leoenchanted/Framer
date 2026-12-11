import { useEffect, useRef, useState } from 'react';
import { Zip, ZipPassThrough } from 'fflate';
import { useEditor, photoSettings } from '../context/EditorContext.jsx';
import {
  getPaletteCardLayout,
  palettePreviewWidth,
} from '../templates/PaletteCard/paletteCardLayout.js';

function encode(canvas, png, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      blob => (blob ? resolve(blob) : reject(new Error('图片编码失败'))),
      png ? 'image/png' : 'image/jpeg',
      quality
    )
  );
}

function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function exportOutputs(template, { photos, sharedSettings }) {
  if (template.collection) {
    const count = template.outputCount(photos, sharedSettings);
    const ready = photos.every(photo => photo.ready);
    return Array.from({ length: count }, (_, index) => ({
      id: index,
      index,
      label: count === 1 ? '成片' : `第 ${index + 1} ${template.outputUnit}`,
      ready,
    }));
  }
  return photos.map((photo, index) => ({
    id: photo.id,
    index,
    label: photo.file.name,
    ready: photo.ready,
    photo,
  }));
}

export function useExport(template) {
  const { state } = useEditor();
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const busy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function executeExport(quality, outputs) {
    if (busy.current || !outputs.length || outputs.some(output => !output.ready)) return false;
    busy.current = true;
    setError('');
    const { photos, sharedSettings } = state;
    const count = outputs.length;
    const png = template.pngOnly || quality === 1;
    const extension = png ? 'png' : 'jpg';
    const chunks = [];
    const archive =
      count > 1
        ? new Zip((err, chunk) => {
            if (err) throw err;
            chunks.push(chunk);
          })
        : null;
    try {
      const bounds = document.querySelector('[data-preview-bounds]')?.getBoundingClientRect();
      for (const [position, output] of outputs.entries()) {
        if (!mounted.current) return false;
        setProgress('正在导出 ' + (position + 1) + ' / ' + count);
        const { index } = output;
        const photo = template.collection ? state.photo : output.photo;
        const settings = photoSettings(sharedSettings, photo, template.id);
        let previewWidth = bounds?.width;
        if (template.id === 'palette-card' && bounds) {
          const layout = getPaletteCardLayout({ ...settings, imageDimensions: photo.dimensions });
          previewWidth = palettePreviewWidth(layout, bounds);
        }
        const canvas = template.exportCanvas
          ? await template.exportCanvas({
              settings,
              photo,
              photos,
              imageBlobUrl: photo?.url,
              imageDimensions: photo?.dimensions,
              extractedColors: photo?.colors,
              quality,
              page: index,
              previewWidth,
            })
          : await (await import('./exportPreview.jsx')).exportPreview(template.Component, {
              photo,
              settings,
              quality,
              bounds,
            });
        const blob = await encode(canvas, png, quality);
        canvas.width = canvas.height = 1;
        const base = template.collection
          ? template.id
          : photo.file.name.replace(/\.[^.]+$/, '').replace(/[/\\:*?"<>|]/g, '_');
        const filename = String(index + 1).padStart(3, '0') + '-' + base + '.' + extension;
        if (!mounted.current) return false;
        if (archive) {
          const entry = new ZipPassThrough(filename);
          archive.add(entry);
          entry.push(new Uint8Array(await blob.arrayBuffer()), true);
        } else download(blob, 'FrameOS-' + filename);
      }
      if (archive) {
        archive.end();
        download(new Blob(chunks, { type: 'application/zip' }), 'FrameOS-' + template.id + '.zip');
      }
      return true;
    } catch {
      if (mounted.current) setError('导出失败。可选择较小尺寸或减少照片后重试。');
      return false;
    } finally {
      busy.current = false;
      if (mounted.current) setProgress('');
    }
  }
  return { executeExport, progress, error, clearError: () => setError('') };
}
