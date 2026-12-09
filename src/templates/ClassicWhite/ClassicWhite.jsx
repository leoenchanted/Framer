import { forwardRef } from 'react';
import styles from './ClassicWhite.module.css';

const ClassicWhite = forwardRef(function ClassicWhite({ imageSrc, settings }, ref) {
  const {
    padding = 120,
    bgColor = '#ffffff',
    textColor = '#000000',
    textContent = '',
    fontSize = 'medium',
    fontFamily = 'Space Grotesk',
  } = settings;

  const fontSizeMap = { small: '12px', medium: '18px', large: '28px' };

  return (
    <div
      ref={ref}
      className={styles.root}
      data-template-root
      style={{
        backgroundColor: bgColor,
        padding: `${padding}px`,
        paddingBottom: `${padding * 1.2}px`,
      }}
    >
      <img className={styles.image} src={imageSrc} alt="" draggable={false} />
      {settings.showExif !== false && textContent && (
        <p
          className={styles.text}
          style={{
            color: textColor,
            fontSize: fontSizeMap[fontSize] || '18px',
            fontFamily: fontFamily,
          }}
        >
          {textContent}
        </p>
      )}
    </div>
  );
});

export default ClassicWhite;
