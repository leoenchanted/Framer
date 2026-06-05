import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getReadableTextColor } from '../../utils/colorContrast.js';
import { getPaletteCardLayout } from './paletteCardLayout.js';
import styles from './PaletteCard.module.css';

const fontPresets = {
  poster: {
    title: '"Bebas Neue", "Noto Sans SC", sans-serif',
    body: '"Space Grotesk", "Noto Sans SC", sans-serif',
    sizeFactor: 1,
  },
  editorial: {
    title: '"Playfair Display", "Noto Serif SC", serif',
    body: '"DM Serif Display", "Noto Serif SC", serif',
    sizeFactor: 0.78,
  },
  brutal: {
    title: '"Anton", "Noto Sans SC", sans-serif',
    body: '"Share Tech Mono", monospace',
    sizeFactor: 0.82,
  },
  serifCn: {
    title: '"Noto Serif SC", serif',
    body: '"Noto Serif SC", serif',
    sizeFactor: 0.72,
  },
};

function getFallbackPreviewBounds() {
  if (typeof window === 'undefined') {
    return {
      width: 992,
      height: 620,
    };
  }
  const ratio = window.innerWidth < 768 ? 0.55 : 0.7;
  const chromeOffset = window.innerWidth < 768 ? 32 : 48;
  const height = Math.max(260, Math.floor(window.innerHeight * ratio - chromeOffset));

  return {
    width: Math.floor(height * 1.6),
    height,
  };
}

function getPreviewBoundsFromRoot(root) {
  if (typeof window === 'undefined' || !root) return getFallbackPreviewBounds();

  const holder = root.closest('[data-preview-bounds]');
  const holderRect = holder?.getBoundingClientRect();

  if (holderRect?.width && holderRect?.height) {
    return {
      width: Math.max(180, Math.floor(holderRect.width)),
      height: Math.max(180, Math.floor(holderRect.height)),
    };
  }

  return getFallbackPreviewBounds();
}

function getPhotoPaneRatio({ actualRatio, isVerticalLayout }) {
  return isVerticalLayout ? actualRatio * 2 : actualRatio / 2;
}

function getPaneDimensions({ frameWidth, actualRatio, isVerticalLayout }) {
  const frameHeight = frameWidth / actualRatio;

  return {
    frameHeight,
    colorPaneWidth: isVerticalLayout ? frameWidth : frameWidth / 2,
    colorPaneHeight: isVerticalLayout ? frameHeight / 2 : frameHeight,
  };
}

function getImageFrameStyle({
  imageSrc,
  imageDimensions,
  paneRatio,
  isAutoAspect,
  cropX,
  cropY,
  cropZoom,
}) {
  if (!imageDimensions?.width || !imageDimensions?.height) {
    return {
      backgroundImage: `url("${imageSrc}")`,
      backgroundPosition: 'center center',
      backgroundSize: 'cover',
    };
  }

  const imageRatio = imageDimensions.width / imageDimensions.height;
  const zoom = isAutoAspect ? 1 : Math.max(1, Number(cropZoom) || 1);
  const x = isAutoAspect ? 50 : Math.min(100, Math.max(0, Number(cropX) || 50));
  const y = isAutoAspect ? 50 : Math.min(100, Math.max(0, Number(cropY) || 50));
  const backgroundSize =
    imageRatio > paneRatio
      ? `auto ${Math.round(100 * zoom * 100) / 100}%`
      : `${Math.round(100 * zoom * 100) / 100}% auto`;

  return {
    backgroundImage: `url("${imageSrc}")`,
    backgroundPosition: `${x}% ${y}%`,
    backgroundSize,
  };
}

function getTextLengthFactor(text) {
  const length = [...(text || '')].length;
  if (length > 34) return 0.42;
  if (length > 24) return 0.52;
  if (length > 16) return 0.64;
  if (length > 10) return 0.78;
  return 1;
}

function getAspectTextFactor(actualRatio) {
  if (actualRatio > 2.05 || actualRatio < 0.5) return 0.62;
  if (actualRatio > 1.68 || actualRatio < 0.75) return 0.76;
  return 1;
}

function getTitleLineHeight(titleSize) {
  if (titleSize < 18) return 1.16;
  if (titleSize < 30) return 1.1;
  if (titleSize < 52) return 1.04;
  return 0.98;
}

function getTypographyVars({
  titleFontSizePx,
  autoFitText,
  fontPreset,
  actualRatio,
  title,
  colorPaneWidth,
  colorPaneHeight,
}) {
  const fontConfig = fontPresets[fontPreset] || fontPresets.poster;
  const widthScale = colorPaneWidth / 430;
  const heightScale = colorPaneHeight / 340;
  const compactScale = Math.min(1, Math.max(0.16, Math.min(widthScale, heightScale)));
  const ratioFactor = autoFitText ? getAspectTextFactor(actualRatio) : 1;
  const lengthFactor = autoFitText ? getTextLengthFactor(title) : 1;
  const baseTitleSize = Number(titleFontSizePx) || 116;
  const titleSize = Math.round(
    Math.max(10, baseTitleSize * 0.72 * fontConfig.sizeFactor * ratioFactor * lengthFactor * compactScale)
  );
  const subtitleSize = Math.round(Math.max(7, titleSize * 0.24));
  const metaSize = Math.round(Math.max(6, titleSize * 0.105));
  const kickerSize = Math.round(Math.max(6, titleSize * 0.12));
  const panelPadding = Math.round(
    Math.max(8, Math.min(28, 24 * ratioFactor * compactScale))
  );
  const panelGap = Math.round(Math.max(4, Math.min(18, 16 * compactScale)));
  const titleLineHeight = getTitleLineHeight(titleSize);

  return {
    fontConfig,
    titleSize,
    subtitleSize,
    metaSize,
    kickerSize,
    panelPadding,
    panelGap,
    titleLineHeight,
  };
}

const PaletteCard = forwardRef(function PaletteCard(
  { imageSrc, settings, imageDimensions, extractedColors = [] },
  ref
) {
  const rootRef = useRef(null);
  const {
    titleFontSizePx = 116,
    autoFitText = true,
    cardTitle = '',
    paletteColor = '',
    cardTextColor = '#000000',
    cardTextColorMode = 'auto',
    fontPreset = 'poster',
    photoPosition = 'auto',
    aspectPreset = 'auto',
    showFrameBorder = true,
    frameBorderWidth = 4,
    frameBorderColor = '#000000',
    showDivider = true,
    cropX = 50,
    cropY = 50,
    cropZoom = 1,
  } = settings;

  const layoutConfig = getPaletteCardLayout({
    imageDimensions,
    aspectPreset,
    photoPosition,
    showFrameBorder,
    frameBorderWidth,
    showDivider,
  });
  const {
    orientation,
    layout,
    isVerticalLayout,
    isAutoAspect,
    actualAspect,
    baseSize,
  } = layoutConfig;
  const [previewBounds, setPreviewBounds] = useState(getFallbackPreviewBounds);
  const color = paletteColor || extractedColors[0] || '#e3d74f';
  const readableTextColor =
    cardTextColorMode === 'custom' ? cardTextColor : getReadableTextColor(color);
  const title = cardTitle || '';
  const actualRatio = actualAspect.width / actualAspect.height;
  const previewMaxWidth = Math.floor(
    Math.min(previewBounds.width, previewBounds.height * actualRatio)
  );
  const maxFrameWidth = orientation === 'portrait' ? 760 : 980;
  const frameWidth = Math.max(1, Math.min(maxFrameWidth, previewMaxWidth));
  const paneDimensions = getPaneDimensions({ frameWidth, actualRatio, isVerticalLayout });
  const typography = useMemo(
    () => getTypographyVars({
      titleFontSizePx,
      autoFitText,
      fontPreset,
      actualRatio,
      title,
      colorPaneWidth: paneDimensions.colorPaneWidth,
      colorPaneHeight: paneDimensions.colorPaneHeight,
    }),
    [
      titleFontSizePx,
      autoFitText,
      fontPreset,
      actualRatio,
      title,
      paneDimensions.colorPaneWidth,
      paneDimensions.colorPaneHeight,
    ]
  );
  const borderWidth = showFrameBorder ? Math.max(0, Number(frameBorderWidth) || 0) : 0;
  const dividerWidth = showDivider ? borderWidth : 0;
  const borderColor = frameBorderColor || '#000000';
  const imageFrameStyle = getImageFrameStyle({
    imageSrc,
    imageDimensions,
    paneRatio: getPhotoPaneRatio({ actualRatio, isVerticalLayout }),
    isAutoAspect,
    cropX,
    cropY,
    cropZoom,
  });

  const setRootRef = useCallback((node) => {
    rootRef.current = node;

    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  }, [ref]);

  useEffect(() => {
    function syncPreviewBounds() {
      setPreviewBounds(getPreviewBoundsFromRoot(rootRef.current));
    }

    syncPreviewBounds();

    const holder = rootRef.current?.closest('[data-preview-bounds]');
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && holder
        ? new ResizeObserver(syncPreviewBounds)
        : null;

    resizeObserver?.observe(holder);

    window.addEventListener('resize', syncPreviewBounds);
    window.visualViewport?.addEventListener('resize', syncPreviewBounds);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncPreviewBounds);
      window.visualViewport?.removeEventListener('resize', syncPreviewBounds);
    };
  }, []);

  const photoPane = (
    <section className={styles.photoPane}>
      <div
        className={styles.imageFrame}
        style={imageFrameStyle}
      >
        <img className={styles.imagePreload} src={imageSrc} alt="" draggable={false} />
      </div>
    </section>
  );

  const colorPane = (
    <section
      className={styles.colorPane}
      style={{
        backgroundColor: color,
        color: readableTextColor,
        '--palette-title-font': typography.fontConfig.title,
        '--palette-body-font': typography.fontConfig.body,
        '--palette-title-size': `${typography.titleSize}px`,
        '--palette-title-line-height': typography.titleLineHeight,
        '--palette-subtitle-size': `${typography.subtitleSize}px`,
        '--palette-meta-size': `${typography.metaSize}px`,
        '--palette-kicker-size': `${typography.kickerSize}px`,
        '--palette-panel-padding': `${typography.panelPadding}px`,
        '--palette-panel-gap': `${typography.panelGap}px`,
      }}
    >
      <div className={styles.kicker}>
        <span>{color.toUpperCase()}</span>
      </div>
      <div className={styles.titleWrap}>
        {title && <h2 className={styles.title}>{title}</h2>}
      </div>
    </section>
  );

  return (
    <div
      ref={setRootRef}
      className={`${styles.root} ${orientation === 'portrait' ? styles.portrait : styles.landscape} ${styles[`layout${layout}`]}`}
      data-template-root
      data-export-mode="scale-preview"
      data-export-base-width={baseSize.width}
      data-export-base-height={baseSize.height}
      style={{
        '--palette-aspect-ratio': `${actualAspect.width} / ${actualAspect.height}`,
        '--palette-frame-border-width': `${borderWidth}px`,
        '--palette-frame-border-color': borderColor,
        '--palette-divider-width': `${dividerWidth}px`,
        '--palette-divider-color': borderColor,
        width: `min(100%, ${frameWidth}px)`,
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
