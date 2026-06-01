import { forwardRef } from 'react';
import styles from './CyberDark.module.css';

const CyberDark = forwardRef(function CyberDark({ imageSrc, settings }, ref) {
  const {
    padding = 100,
    bgColor = '#111111',
    textColor = '#ffffff',
    textContent = '',
    fontSize = 'medium',
    fontFamily = 'Share Tech Mono',
  } = settings;

  const fontSizeMap = { small: '11px', medium: '16px', large: '24px' };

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
      <img className={styles.image} src={imageSrc} alt="" draggable={false} />
      {textContent && (
        <p
          className={styles.text}
          style={{
            color: textColor,
            fontSize: fontSizeMap[fontSize] || '16px',
            fontFamily: fontFamily,
          }}
        >
          {'// ' + textContent}
        </p>
      )}
    </div>
  );
});

export default CyberDark;
