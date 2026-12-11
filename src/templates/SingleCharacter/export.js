import { loadImageFromUrl } from '../../utils/imageUtils.js';
import { getQualitySizeScale } from '../PaletteCard/paletteCardLayout.js';
import {
  characterFont,
  firstHan,
  measureGlyph,
  period,
  sentenceBox,
  sentenceColor,
  sentenceUnits,
} from './characterLayout.js';

export default async function exportSingleCharacter({
  imageBlobUrl,
  extractedColors,
  settings,
  quality,
}) {
  const glyph = firstHan(settings.character);
  if (!glyph) throw new Error('输入一个汉字后再导出。');
  const photo = await loadImageFromUrl(imageBlobUrl, 20000);
  await document.fonts?.load(characterFont, glyph).catch(() => {});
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
  const box = sentenceBox(image, settings.characterPose);
  const metrics = measureGlyph(glyph);
  ctx.translate(box.x, box.y);
  ctx.scale(box.width / sentenceUnits.width, box.height / sentenceUnits.height);
  ctx.fillStyle = ctx.strokeStyle = sentenceColor(settings, extractedColors);
  ctx.font = characterFont;
  ctx.fillText(glyph, metrics.x, metrics.y);
  ctx.lineWidth = period.stroke;
  ctx.beginPath();
  ctx.arc(period.x, period.y, period.radius - period.stroke / 2, 0, 2 * Math.PI);
  ctx.stroke();
  return canvas;
}
