import { forwardRef } from 'react';
import styles from './DeviceFrame.module.css';

const DeviceFrame = forwardRef(function DeviceFrame({ imageSrc, settings }, ref) {
  const {
    bgColor = '#f4f4f4',
    textColor = '#ffffff',
    textContent = '',
    fontSize = 'small',
    fontFamily = 'Space Grotesk',
    deviceType = 'phone',
    deviceColor = '#333333',
  } = settings;

  const fontSizeMap = { small: '10px', medium: '14px', large: '20px' };
  const isPhone = deviceType === 'phone';

  return (
    <div
      ref={ref}
      className={styles.root}
      data-template-root
      style={{
        backgroundColor: settings.darkFrame ? '#202027' : bgColor,
        padding: '60px',
      }}
    >
      <div
        className={`${styles.device} ${isPhone ? styles.phone : styles.laptop}`}
        style={{ backgroundColor: deviceColor }}
      >
        {isPhone && (
          <>
            <div className={styles.notch} />
            <div className={styles.screen}>
              <img className={styles.image} src={imageSrc} alt="" draggable={false} />
            </div>
            <div className={styles.homeIndicator} />
          </>
        )}
        {!isPhone && (
          <div className={styles.laptopBody}>
            <div className={styles.laptopScreen}>
              <div className={styles.laptopBezel}>
                <div className={styles.camera} />
                <img className={styles.image} src={imageSrc} alt="" draggable={false} />
              </div>
            </div>
            <div className={styles.laptopBase}>
              <div className={styles.keyboard} />
            </div>
          </div>
        )}
        {textContent && (
          <p
            className={isPhone ? styles.phoneText : styles.laptopText}
            style={{
              color: textColor,
              fontSize: fontSizeMap[fontSize] || '10px',
              fontFamily: fontFamily,
            }}
          >
            {textContent}
          </p>
        )}
      </div>
    </div>
  );
});

export default DeviceFrame;
