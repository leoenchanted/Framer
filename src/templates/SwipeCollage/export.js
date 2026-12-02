import { buildSpread, screenCount, viewSpread } from './swipeLayout.js';
import { renderPrint } from '../../components/print/renderPrint.js';

export const outputCount = (_, settings) => screenCount(settings);
export default function exportSwipePage({ photos, settings, page, quality }) {
  const spread = buildSpread(photos, settings);
  return renderPrint(viewSpread(spread, page), quality);
}
