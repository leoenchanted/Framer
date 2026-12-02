import { Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { Suspense, lazy, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { getTemplateById } from './templates/registry.js';
import { prefersReducedMotion } from './utils/motion.js';
import Dialog from './components/ui/Dialog.jsx';
import styles from './App.module.css';

const MarketPage = lazy(() => import('./pages/MarketPage/MarketPage.jsx'));
const WorkbenchPage = lazy(() => import('./pages/WorkbenchPage/WorkbenchPage.jsx'));

function Header() {
  const headerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [guideOpen, setGuideOpen] = useState(false);
  const isWorkbench = location.pathname.startsWith('/edit/');
  const templateId = isWorkbench ? location.pathname.slice('/edit/'.length) : '';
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
        <Link className={styles.masthead} to="/" aria-label="FRAMEKIT 首页">
          <div className={styles.logo}><i /></div>
          <div className={styles.headerCopy}>
            <strong>FRAMEKIT</strong>
            <span>PHOTO LAYOUT JOURNAL</span>
          </div>
        </Link>
      )}
      <nav className={styles.headerTools} aria-label="主导航">
        <Link to="/#templates">模板目录</Link>
        <button type="button" onClick={() => setGuideOpen(true)}>使用说明</button>
        <div className={styles.status}>
          <span className={styles.statusDot} />
          LOCAL PROCESSING
        </div>
      </nav>
      <Dialog open={guideOpen} onClose={() => setGuideOpen(false)} label="使用说明">
        <div className={styles.guide}>
          <h2>使用说明</h2>
          <ol>
            <li>选模板。跨屏拼图将一幅构图切成轮播图，胶片拼接把多张照片合为一卷。社媒画布、色卡与相机手记可以逐张出图。</li>
            <li>导入照片。拖入文件或从相册多选，再用缩略图切换当前照片或调整顺序。</li>
            <li>下载成片。选择画质后，单张直接下载，多张按顺序打包为 ZIP。照片在当前浏览器处理。</li>
          </ol>
          <div className={styles.guideActions}>
            <a href="/studio/credits.txt" target="_blank" rel="noreferrer">素材署名 ↗</a>
            <button type="button" onClick={() => setGuideOpen(false)}>知道了</button>
          </div>
        </div>
      </Dialog>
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
