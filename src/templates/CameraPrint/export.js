import { cameraScene } from './cameraLayout.js';
import { renderPrint } from '../../components/print/renderPrint.js';
export default function exportCamera({ photo, settings, quality }) {
  return renderPrint(cameraScene(photo, settings), quality);
}
