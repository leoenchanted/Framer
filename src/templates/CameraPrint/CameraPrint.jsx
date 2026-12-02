import { forwardRef } from 'react';
import PrintPreview from '../../components/print/PrintPreview.jsx';
import { cameraScene } from './cameraLayout.js';
import styles from './CameraPrint.module.css';
export default forwardRef(function CameraPrint({ photo, settings }, ref) {
  return <PrintPreview ref={ref} className={styles.print} scene={cameraScene(photo, settings)} />;
});
