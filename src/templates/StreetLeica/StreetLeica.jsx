import { forwardRef } from 'react';
import styles from './StreetLeica.module.css';

const StreetLeica = forwardRef(function StreetLeica({ imageSrc, settings }, ref) {
  const {
    padding = 80,
    bgColor = '#ffffff',
    textColor = '#000000',
    textContent = '',
    fontSize = 'medium',
    fontFamily = 'Space Grotesk',
  } = settings;

  const footerColor = settings.darkTheme ? '#FAF9F6' : textColor;
  const fontSizeMap = { small: '11px', medium: '16px', large: '24px' };

  return (
    <div
      ref={ref}
      className={styles.root}
      data-template-root
      style={{
        backgroundColor: bgColor,
        padding: `${padding}px`,
        paddingBottom: `${padding * 1.3}px`,
      }}
    >
      <img className={styles.image} src={imageSrc} alt="" draggable={false} />
      <div className={styles.divider} style={{ borderColor: textColor + '33' }} />
      <div
        className={styles.textRow}
        style={settings.darkTheme ? { background: '#121218', padding: '12px 14px' } : undefined}
      >
        {textContent && (
          <p
            className={styles.text}
            style={{
              color: footerColor,
              fontSize: fontSizeMap[fontSize] || '16px',
              fontFamily: fontFamily,
            }}
          >
            {textContent.toUpperCase()}
          </p>
        )}
        <div className={styles.redDot} />
      </div>
    </div>
  );
});

export default StreetLeica;
