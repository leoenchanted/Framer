import { filmScene, filmMetrics } from './filmLayout.js';
import { renderPrint } from '../../components/print/renderPrint.js';
export default function exportFilm({ photos, settings, quality, page = 0 }) {
  return renderPrint(filmScene(photos, settings, page), quality);
}

export const outputCount = (photos, settings) => filmMetrics(photos.length, settings).pages;
