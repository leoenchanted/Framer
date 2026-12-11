import { loadImageFromUrl } from '../../utils/imageUtils.js';
import { getQualitySizeScale } from '../PaletteCard/paletteCardLayout.js';
import {
  characterFont,
  measureSentence,
  period,
  sentenceBox,
  sentenceColor,
  sentenceText,
} from './characterLayout.js';

export default async function exportSingleCharacter({
  imageBlobUrl,
  extractedColors,
  settings,
  quality,
}) {
  const text = sentenceText(settings.character);
  if (!text) throw new Error('输入文字后再导出。');
  const photo = await loadImageFromUrl(imageBlobUrl, 20000);
  await document.fonts?.load(characterFont, text).catch(() => {});
  const image = { width: photo.naturalWidth, height: photo.naturalHeight };
  const scale =
    Math.min(
      1,
      14000 / Math.max(image.width, image.height),
      Math.sqrt(32000000 / (image.width * image.height))
    ) * getQualitySizeScale(quality);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(image.width * scale));
  canvas.height = Math.max(1, Math.floor(image.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(canvas.width / image.width, canvas.height / image.height);
  ctx.imageSmoothingQuality = 'high';
  if (quality !== 1) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, image.width, image.height);
  }
  ctx.drawImage(photo, 0, 0);
  const metrics = measureSentence(text);
  const box = sentenceBox(image, settings.characterPose, metrics);
  ctx.translate(box.x, box.y);
  ctx.scale(box.width / metrics.width, box.height / metrics.height);
  ctx.fillStyle = ctx.strokeStyle = sentenceColor(settings, extractedColors);
  ctx.font = characterFont;
  ctx.fillText(text, metrics.x, metrics.y);
  ctx.lineWidth = period.stroke;
  ctx.beginPath();
  ctx.arc(metrics.periodX, period.y, period.radius - period.stroke / 2, 0, 2 * Math.PI);
  ctx.stroke();
  return canvas;
}
