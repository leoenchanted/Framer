import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Suspense, lazy, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { getTemplateById } from './templates/registry.js';
import { prefersReducedMotion } from './utils/motion.js';
import styles from './App.module.css';

const MarketPage = lazy(() => import('./pages/MarketPage/MarketPage.jsx'));
const WorkbenchPage = lazy(() => import('./pages/WorkbenchPage/WorkbenchPage.jsx'));

function Header() {
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isWorkbench = location.pathname.startsWith('/edit/');
  const templateId = isWorkbench ? decodeURIComponent(location.pathname.split('/edit/')[1] || '') : '';
  const template = templateId ? getTemplateById(templateId) : null;
  const returnTo = location.state?.returnTo || '/';

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {
      gsap.from(headerRef.current, {
        y: -14,
        opacity: 0,
        duration: 0.38,
        ease: 'power2.out',
      });
    }, headerRef);

    return () => context.revert();
  }, []);

  return (
    <header ref={headerRef} className={styles.header}>
      {isWorkbench ? (
        <div className={styles.studioTitle}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => navigate(returnTo)}
            aria-label="返回模板市场"
          >
            ←
          </button>
          <div className={styles.headerCopy}>
            <strong>{template?.name || '编辑工作台'}</strong>
            <span>EDITORIAL CANVAS / LOCAL RENDER</span>
          </div>
        </div>
      ) : (
        <div className={styles.masthead}>
          <div className={styles.logo}><i /></div>
          <div className={styles.headerCopy}>
            <strong>FRAMEKIT</strong>
            <span>PHOTO LAYOUT JOURNAL</span>
          </div>
        </div>
      )}
      <div className={styles.status}>
        <span className={styles.statusDot} />
        LOCAL PROCESSING
      </div>
    </header>
  );
}

function MotionRules() {
  const rulesRef = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {
      gsap.to(`.${styles.movingRuleOne}`, {
        x: 180,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      gsap.to(`.${styles.movingRuleTwo}`, {
        x: -160,
        duration: 9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, rulesRef);

    return () => context.revert();
  }, []);

  return (
    <div ref={rulesRef} aria-hidden="true">
      <span className={styles.movingRuleOne} />
      <span className={styles.movingRuleTwo} />
    </div>
  );
}

export default function App() {
  return (
    <>
      <MotionRules />
      <Header />
      <main className={styles.main}>
        <Suspense fallback={<div className={styles.loading}>LOADING...</div>}>
          <Routes>
            <Route path="/" element={<MarketPage mode="public" />} />
            <Route path="/hide" element={<MarketPage mode="hidden" />} />
            <Route path="/edit/:templateId" element={<WorkbenchPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
