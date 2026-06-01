import { forwardRef } from 'react';
import styles from './SplitColor.module.css';

const SplitColor = forwardRef(function SplitColor({ imageSrc, settings }, ref) {
  const {
    bgColor = '#ffffff',
    textColor = '#ffffff',
    textContent = '',
    fontSize = 'medium',
    fontFamily = 'Space Grotesk',
    splitColor = '#4A90D9',
    splitRatio = 40,
  } = settings;

  const fontSizeMap = { small: '14px', medium: '22px', large: '34px' };

  return (
    <div
      ref={ref}
      className={styles.root}
      data-template-root
      style={{
        backgroundColor: bgColor,
      }}
    >
      <div
        className={styles.colorBlock}
        style={{
          backgroundColor: splitColor,
          flex: `0 0 ${splitRatio}%`,
        }}
      >
        {textContent && (
          <p
            className={styles.text}
            style={{
              color: textColor,
              fontSize: fontSizeMap[fontSize] || '22px',
              fontFamily: fontFamily,
            }}
          >
            {textContent}
          </p>
        )}
      </div>
      <div className={styles.imageBlock} style={{ flex: `0 0 ${100 - splitRatio}%` }}>
        <img className={styles.image} src={imageSrc} alt="" draggable={false} />
      </div>
    </div>
  );
});

export default SplitColor;
