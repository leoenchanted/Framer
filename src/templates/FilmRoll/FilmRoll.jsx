import { forwardRef } from 'react';
import PrintPreview from '../../components/print/PrintPreview.jsx';
import { filmScene } from './filmLayout.js';
import styles from './FilmRoll.module.css';
export default forwardRef(function FilmRoll({ photos, settings }, ref) {
  return (
    <PrintPreview
      ref={ref}
      className={styles.roll}
      scene={filmScene(photos, settings, settings.sliceIndex, true)}
    />
  );
});
