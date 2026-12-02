import { useId, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Link, useNavigate } from 'react-router-dom';
import Dialog from '../../components/ui/Dialog.jsx';
import { prefersReducedMotion } from '../../utils/motion.js';
import TemplateSample from './TemplateSample.jsx';
import styles from './TemplateCard.module.css';

const templateTags = {
  'palette-card': ['AUTO COLOR', 'EDITORIAL TYPE', 'PORTFOLIO'],
  'social-canvas': ['NO CROP', 'SOCIAL RATIO', 'NATIVE PIXEL'],
  'swipe-collage': ['CAROUSEL', 'LAYERS', 'ZIP EXPORT'],
  'film-roll': ['135 / 120', 'CONTACT SHEET', 'PNG'],
  'camera-print': ['CAMERA BODY', 'EXIF', 'BATCH EXPORT'],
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

  if (['swipe-collage', 'film-roll', 'camera-print'].includes(template.id)) {
    return (
      <div className={`${styles.visual} ${styles.addedVisual}`}>
        <TemplateSample id={template.id} />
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
  const [showInfo, setShowInfo] = useState(false);
  const titleId = useId();
  const path = `/edit/${template.id}`;
  const routeState = { returnTo: marketMode === 'hidden' ? '/hide' : '/' };
  const leaveAnimation = useRef(null);

  useLayoutEffect(() => {
    const card = cardRef.current;
    const scan = scanRef.current;
    if (!card || prefersReducedMotion()) return;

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
      leaveAnimation.current?.kill();
      gsap.killTweensOf([card, scan]);
    };
  }, []);

  function handleClick(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || prefersReducedMotion()) return;
    event.preventDefault();
    if (navigatingRef.current) return;
    navigatingRef.current = true;

    const transitionTarget = cardRef.current?.closest('[data-market-page]') || cardRef.current;
    leaveAnimation.current = gsap.to(transitionTarget, {
      opacity: 0,
      duration: 0.16,
      ease: 'power1.out',
      onComplete: () => navigate(path, { state: routeState }),
    });
  }

  function closeInfo() {
    setShowInfo(false);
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
      <article className={styles.motionShell} data-template-card-entry>
        <div
          ref={cardRef}
          className={styles.card}
          data-template-card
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
            onClick={() => setShowInfo(true)}
            aria-label={`查看 ${template.name} 的模板说明`}
            title="查看模板说明"
          >
            i
          </button>
          {marketMode === 'hidden' && <span className={styles.hiddenFlag}>TESTING</span>}
          <TemplateVisual template={template} />
          <div className={styles.copyArea}>
            <div>
              <h3 id={titleId} className={styles.name}>{template.name}</h3>
              <p className={styles.description}>{template.description}</p>
              <div className={styles.tagRow}>
                {tags.slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}
              </div>
            </div>
            <div className={styles.arrow} aria-hidden="true"><span>→</span></div>
          </div>
          <Link className={styles.cardLink} to={path} state={routeState} aria-labelledby={titleId} onClick={handleClick} />
        </div>
      </article>

      <Dialog open={showInfo} onClose={closeInfo} label={template.name + '说明'}>
        <div className={styles.dialogHeader}>
          <span className={styles.dialogTag}>{template.tag}</span>
          <button type="button" className={styles.closeButton} onClick={closeInfo} aria-label="关闭说明">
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
