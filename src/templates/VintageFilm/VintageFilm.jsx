import { forwardRef } from 'react';
import styles from './VintageFilm.module.css';

const VintageFilm = forwardRef(function VintageFilm({ imageSrc, settings }, ref) {
  const {
    padding = 130,
    bgColor = '#FAF6EE',
    textColor = '#222222',
    textContent = '',
    fontSize = 'medium',
    fontFamily = 'Georgia, serif',
  } = settings;

  const fontSizeMap = { small: '13px', medium: '19px', large: '28px' };

  return (
    <div
      ref={ref}
      className={styles.root}
      data-template-root
      style={{
        backgroundColor: bgColor,
        padding: `${padding}px`,
      }}
    >
      <div className={styles.frame} style={{ borderColor: textColor }}>
        <img className={styles.image} src={imageSrc} alt="" draggable={false} />
      </div>
      {settings.dateText && <div className={styles.dateStamp}>{settings.dateText}</div>}
      {textContent && (
        <p
          className={styles.text}
          style={{
            color: textColor,
            fontSize: fontSizeMap[fontSize] || '19px',
            fontFamily: fontFamily,
          }}
        >
          {textContent}
        </p>
      )}
    </div>
  );
});

export default VintageFilm;
