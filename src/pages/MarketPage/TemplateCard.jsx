import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useNavigate } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import { prefersReducedMotion } from '../../utils/motion.js';
import styles from './TemplateCard.module.css';

const templateTags = {
  'palette-card': ['AUTO COLOR', 'EDITORIAL TYPE', 'PORTFOLIO'],
  'social-canvas': ['NO CROP', 'SOCIAL RATIO', 'NATIVE PIXEL'],
};

function TemplateVisual({ template }) {
  if (template.id === 'palette-card') {
    return (
      <div className={`${styles.visual} ${styles.paletteVisual}`}>
        <div className={styles.paletteDesign}>
          <div className={styles.palettePhoto} />
          <div className={styles.paletteSwatch}>
            <span>#A9826E</span>
            <strong>A quiet<br />afternoon</strong>
          </div>
        </div>
      </div>
    );
  }

  if (template.id === 'social-canvas') {
    return (
      <div className={`${styles.visual} ${styles.socialVisual}`}>
        <div className={styles.socialPoster}>
          <span>03:04 / CONTAIN</span>
          <div className={styles.socialPhoto} />
          <small>FRAME / 002</small>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.visual} ${styles.genericVisual}`}>
      <div
        className={styles.genericMock}
        style={{
          backgroundColor: template.thumbnailStyle?.bgColor || '#ffffff',
          color: template.thumbnailStyle?.textColor || '#000000',
        }}
      >
        <div />
        <span>{template.tag}</span>
      </div>
    </div>
  );
}

export default function TemplateCard({ template, marketMode = 'public', index = 0 }) {
  const cardRef = useRef(null);
  const scanRef = useRef(null);
  const navigatingRef = useRef(false);
  const hoveredRef = useRef(false);
  const resetCallRef = useRef(null);
  const rotationXToRef = useRef(null);
  const rotationYToRef = useRef(null);
  const yToRef = useRef(null);
  const navigate = useNavigate();
  const { dispatch } = useEditor();
  const [showInfo, setShowInfo] = useState(false);

  useLayoutEffect(() => {
    if (!cardRef.current || prefersReducedMotion()) return undefined;

    rotationXToRef.current = gsap.quickTo(cardRef.current, 'rotationX', {
      duration: 0.18,
      ease: 'power2.out',
    });
    rotationYToRef.current = gsap.quickTo(cardRef.current, 'rotationY', {
      duration: 0.18,
      ease: 'power2.out',
    });
    yToRef.current = gsap.quickTo(cardRef.current, 'y', {
      duration: 0.2,
      ease: 'power2.out',
    });

    return () => {
      resetCallRef.current?.kill();
      gsap.killTweensOf(cardRef.current);
    };
  }, []);

  function navigateToTemplate() {
    dispatch({
      type: 'SELECT_TEMPLATE',
      payload: {
        templateId: template.id,
        defaultSettings: template.defaultSettings,
      },
    });
    navigate(`/edit/${template.id}`, {
      state: { returnTo: marketMode === 'hidden' ? '/hide' : '/' },
    });
  }

  function handleClick() {
    if (navigatingRef.current) return;
    navigatingRef.current = true;

    if (prefersReducedMotion()) {
      navigateToTemplate();
      return;
    }

    const transitionTarget = cardRef.current?.closest('[data-market-page]') || cardRef.current;
    gsap.to(transitionTarget, {
      opacity: 0,
      duration: 0.16,
      ease: 'power1.out',
      onComplete: navigateToTemplate,
    });
  }

  function openInfo(e) {
    e.stopPropagation();
    setShowInfo(true);
  }

  function closeInfo() {
    setShowInfo(false);
  }

  function handleCardKeyDown(event) {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    handleClick();
  }

  function handleMouseEnter() {
    if (prefersReducedMotion()) return;

    hoveredRef.current = true;
    resetCallRef.current?.kill();
    gsap.set(cardRef.current, {
      transformPerspective: 1100,
      transformOrigin: 'center center',
      willChange: 'transform',
    });
    gsap.fromTo(
      scanRef.current,
      { yPercent: 0, opacity: 0 },
      { yPercent: 560, opacity: 1, duration: 1.05, ease: 'power1.out', overwrite: true }
    );
    yToRef.current?.(-2);
  }

  function handleMouseMove(event) {
    if (prefersReducedMotion() || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    rotationYToRef.current?.(x * 2.2);
    rotationXToRef.current?.(-y * 2.2);
  }

  function handleMouseLeave() {
    if (prefersReducedMotion()) return;

    hoveredRef.current = false;
    gsap.killTweensOf(scanRef.current);
    gsap.to(scanRef.current, { opacity: 0, duration: 0.12, overwrite: true });
    yToRef.current?.(0);
    rotationXToRef.current?.(0);
    rotationYToRef.current?.(0);

    resetCallRef.current?.kill();
    resetCallRef.current = gsap.delayedCall(0.26, () => {
      if (!hoveredRef.current && cardRef.current) {
        gsap.set(cardRef.current, { clearProps: 'transform,willChange' });
      }
    });
  }

  const capabilities = template.capabilities || [];
  const tags = templateTags[template.id] || [template.tag, 'LOCAL CANVAS'];
  const cardNumber = String(index + 1).padStart(2, '0');

  return (
    <>
      <div className={styles.motionShell} data-template-card-entry>
        <div
          ref={cardRef}
          className={styles.card}
          data-template-card
          role="button"
          tabIndex={0}
          onClick={handleClick}
          onKeyDown={handleCardKeyDown}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <span className={styles.cornerTop} />
          <span className={styles.cornerBottom} />
          <span ref={scanRef} className={styles.scan} />
          <span className={styles.cardIndex}><b>{cardNumber}</b> / {template.tag}</span>
          <span className={styles.cardSide}>PHOTO · LAYOUT · EXPORT</span>
          <button
            type="button"
            className={styles.infoButton}
            onClick={openInfo}
            aria-label={`查看 ${template.name} 的模板说明`}
            title="查看模板说明"
          >
            i
          </button>
          {marketMode === 'hidden' && <span className={styles.hiddenFlag}>TESTING</span>}
          <TemplateVisual template={template} />
          <div className={styles.copyArea}>
            <div>
              <h3 className={styles.name}>{template.name}</h3>
              <p className={styles.description}>{template.description}</p>
              <div className={styles.tagRow}>
                {tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </div>
            <div className={styles.arrow} aria-hidden="true"><span>→</span></div>
          </div>
        </div>
      </div>

      <Dialog open={showInfo} onClose={closeInfo}>
        <div className={styles.dialogHeader}>
          <span className={styles.dialogTag}>{template.tag}</span>
          <button type="button" className={styles.closeButton} onClick={closeInfo}>
            ×
          </button>
        </div>
        <h3 className={styles.dialogTitle}>{template.name}</h3>
        <p className={styles.dialogText}>
          {template.description || '这个模板还在测试中，等待补充具体效果说明。'}
        </p>
        {capabilities.length > 0 && (
          <ul className={styles.capabilityList}>
            {capabilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </Dialog>
    </>
  );
}
