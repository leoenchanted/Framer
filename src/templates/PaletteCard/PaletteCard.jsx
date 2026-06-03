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

  const holder = root.parentElement?.parentElement;
  const holderRect = holder?.getBoundingClientRect();

  if (holderRect?.width && holderRect?.height) {
    const inset = window.innerWidth < 768 ? 12 : 0;

    return {
      width: Math.max(180, Math.floor(holderRect.width - inset)),
      height: Math.max(180, Math.floor(holderRect.height - inset)),
    };
  }

  return getFallbackPreviewBounds();
}

function getTextLengthFactor(text) {
  const length = [...(text || '')].length;
  if (length > 22) return 0.62;
  if (length > 16) return 0.72;
  if (length > 10) return 0.84;
  return 1;
}

function getAspectTextFactor(actualRatio) {
  if (actualRatio > 2.05 || actualRatio < 0.5) return 0.62;
  if (actualRatio > 1.68 || actualRatio < 0.75) return 0.76;
  return 1;
}

function getTypographyVars({
  titleFontSizePx,
  autoFitText,
  fontPreset,
  actualRatio,
  title,
  previewMaxWidth,
}) {
  const fontConfig = fontPresets[fontPreset] || fontPresets.poster;
  const compactScale = Math.min(1, Math.max(0.42, previewMaxWidth / 760));
  const ratioFactor = autoFitText ? getAspectTextFactor(actualRatio) : 1;
  const lengthFactor = autoFitText ? getTextLengthFactor(title) : 1;
  const baseTitleSize = Number(titleFontSizePx) || 116;
  const titleSize = Math.round(
    Math.max(28, baseTitleSize * fontConfig.sizeFactor * ratioFactor * lengthFactor * compactScale)
  );
  const subtitleSize = Math.round(Math.max(15, titleSize * 0.24));
  const metaSize = Math.round(Math.max(10, titleSize * 0.105));
  const kickerSize = Math.round(Math.max(10, titleSize * 0.12));
  const panelPadding = Math.round(
    Math.max(18, Math.min(54, 46 * ratioFactor * Math.min(1, compactScale + 0.18)))
  );

  return {
    fontConfig,
    titleSize,
    subtitleSize,
    metaSize,
    kickerSize,
    panelPadding,
  };
}

const PaletteCard = forwardRef(function PaletteCard(
  { imageSrc, settings, imageDimensions, extractedColors = [] },
  ref
) {
  const rootRef = useRef(null);
  const {
    textContent = '',
    titleFontSizePx = 116,
    autoFitText = true,
    cardTitle = 'COLOR FIELD',
    cardSubtitle = 'FRAME.OS PALETTE STUDY',
    cardMeta = '',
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
  } = settings;

  const layoutConfig = getPaletteCardLayout({
    imageDimensions,
    aspectPreset,
    photoPosition,
  });
  const { orientation, layout, isVerticalLayout, actualAspect, baseSize } = layoutConfig;
  const [previewBounds, setPreviewBounds] = useState(getFallbackPreviewBounds);
  const color = paletteColor || extractedColors[0] || '#e3d74f';
  const readableTextColor =
    cardTextColorMode === 'custom' ? cardTextColor : getReadableTextColor(color);
  const title = cardTitle || 'COLOR FIELD';
  const meta = cardMeta || textContent || '';
  const actualRatio = actualAspect.width / actualAspect.height;
  const previewMaxWidth = Math.floor(
    Math.min(previewBounds.width, previewBounds.height * actualRatio)
  );
  const maxFrameWidth = orientation === 'portrait' ? 760 : 980;
  const frameWidth = Math.max(1, Math.min(maxFrameWidth, previewMaxWidth));
  const typography = useMemo(
    () => getTypographyVars({
      titleFontSizePx,
      autoFitText,
      fontPreset,
      actualRatio,
      title,
      previewMaxWidth: frameWidth,
    }),
    [titleFontSizePx, autoFitText, fontPreset, actualRatio, title, frameWidth]
  );
  const borderWidth = showFrameBorder ? Math.max(0, Number(frameBorderWidth) || 0) : 0;
  const dividerWidth = showDivider ? borderWidth : 0;
  const borderColor = frameBorderColor || '#000000';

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

    const holder = rootRef.current?.parentElement?.parentElement;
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
        style={{ backgroundImage: `url("${imageSrc}")` }}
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
        '--palette-subtitle-size': `${typography.subtitleSize}px`,
        '--palette-meta-size': `${typography.metaSize}px`,
        '--palette-kicker-size': `${typography.kickerSize}px`,
        '--palette-panel-padding': `${typography.panelPadding}px`,
      }}
    >
      <div className={styles.kicker}>
        <span>{color.toUpperCase()}</span>
      </div>
      <div className={styles.titleWrap}>
        <h2 className={styles.title}>{title}</h2>
      </div>
      <div className={styles.bottomBlock}>
        <p className={styles.subtitle}>{cardSubtitle}</p>
        {meta && <p className={styles.meta}>{meta}</p>}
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
