import { forwardRef } from 'react';
import { getReadableTextColor } from '../../utils/colorContrast.js';
import styles from './PaletteCard.module.css';

const fontPresets = {
  poster: {
    title: '"Bebas Neue", "Noto Sans SC", sans-serif',
    body: '"Space Grotesk", "Noto Sans SC", sans-serif',
  },
  editorial: {
    title: '"Playfair Display", "Noto Serif SC", serif',
    body: '"DM Serif Display", "Noto Serif SC", serif',
  },
  brutal: {
    title: '"Anton", "Noto Sans SC", sans-serif',
    body: '"Share Tech Mono", monospace',
  },
  serifCn: {
    title: '"Noto Serif SC", serif',
    body: '"Noto Serif SC", serif',
  },
};

const fontSizeMap = {
  small: 'clamp(48px, 8vw, 96px)',
  medium: 'clamp(64px, 10vw, 132px)',
  large: 'clamp(82px, 13vw, 172px)',
};

function getOrientation(imageDimensions) {
  if (!imageDimensions?.width || !imageDimensions?.height) return 'landscape';
  return imageDimensions.width >= imageDimensions.height ? 'landscape' : 'portrait';
}

function getLayout(photoPosition, orientation) {
  if (photoPosition && photoPosition !== 'auto') return photoPosition;
  return orientation === 'portrait' ? 'top' : 'left';
}

const PaletteCard = forwardRef(function PaletteCard(
  { imageSrc, settings, imageDimensions, extractedColors = [] },
  ref
) {
  const {
    textContent = '',
    fontSize = 'medium',
    cardTitle = 'COLOR FIELD',
    cardSubtitle = 'FRAME.OS PALETTE STUDY',
    cardMeta = '',
    paletteColor = '',
    cardTextColor = '#000000',
    cardTextColorMode = 'auto',
    fontPreset = 'poster',
    photoPosition = 'auto',
  } = settings;

  const orientation = getOrientation(imageDimensions);
  const layout = getLayout(photoPosition, orientation);
  const color = paletteColor || extractedColors[0] || '#e3d74f';
  const readableTextColor =
    cardTextColorMode === 'custom' ? cardTextColor : getReadableTextColor(color);
  const title = cardTitle || 'COLOR FIELD';
  const meta = cardMeta || textContent || 'SHOT ON FRAME.OS';
  const fonts = fontPresets[fontPreset] || fontPresets.poster;
  const isVerticalLayout = layout === 'top' || layout === 'bottom';
  const exportWidth = orientation === 'portrait' ? 1800 : 2400;
  const exportHeight = orientation === 'portrait' ? 2400 : 1800;

  const photoPane = (
    <section className={styles.photoPane}>
      <img className={styles.image} src={imageSrc} alt="" draggable={false} />
    </section>
  );

  const colorPane = (
    <section
      className={styles.colorPane}
      style={{
        backgroundColor: color,
        color: readableTextColor,
        '--palette-title-font': fonts.title,
        '--palette-body-font': fonts.body,
        '--palette-title-size': fontSizeMap[fontSize] || fontSizeMap.medium,
      }}
    >
      <div className={styles.kicker}>
        <span>PRIMARY CHROMA</span>
        <span>{color.toUpperCase()}</span>
      </div>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.bottomBlock}>
        <p className={styles.subtitle}>{cardSubtitle}</p>
        <p className={styles.meta}>{meta}</p>
      </div>
    </section>
  );

  return (
    <div
      ref={ref}
      className={`${styles.root} ${orientation === 'portrait' ? styles.portrait : styles.landscape} ${styles[`layout${layout}`]}`}
      data-template-root
      data-fixed-export-frame
      data-export-width={exportWidth}
      data-export-height={exportHeight}
      style={{
        gridTemplateColumns: isVerticalLayout ? '1fr' : '1fr 1fr',
        gridTemplateRows: isVerticalLayout ? '1fr 1fr' : '1fr',
      }}
    >
      {layout === 'right' || layout === 'bottom' ? colorPane : photoPane}
      {layout === 'right' || layout === 'bottom' ? photoPane : colorPane}
    </div>
  );
});

export default PaletteCard;
