import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Suspense, lazy, useState } from 'react';
import Dialog from './components/ui/Dialog.jsx';
import styles from './App.module.css';

const MarketPage = lazy(() => import('./pages/MarketPage/MarketPage.jsx'));
const WorkbenchPage = lazy(() => import('./pages/WorkbenchPage/WorkbenchPage.jsx'));

function Header() {
  const [guide, setGuide] = useState(false);
  return (
    <header className={styles.header}>
      <Link className={styles.brand} to="/" aria-label="FRAME.OS 首页">
        <i aria-hidden="true" />
        FRAME<span>.OS</span>
      </Link>
      <nav aria-label="主导航">
        <Link to="/#templates">模板目录</Link>
        <button onClick={() => setGuide(true)}>使用说明</button>
      </nav>
      <span className={styles.status}>
        <b />
        本地处理
      </span>
      <Dialog open={guide} onClose={() => setGuide(false)} label="使用说明">
        <div className={styles.guide}>
          <h2>使用说明</h2>
          <ol>
            <li>
              <strong>选版式</strong>
              <p>跨屏拼图把连续构图切成轮播图，胶片拼接把多张照片合为一卷。社媒画布、色卡与相机手记可以逐张出图。</p>
            </li>
            <li>
              <strong>放入照片</strong>
              <p>拖入文件或从相册多选。点击缩略图切换当前照片，用前移和后移调整顺序。</p>
            </li>
            <li>
              <strong>下载成片</strong>
              <p>选择画质后，单张直接下载，多张按顺序打包为 ZIP。照片在当前浏览器处理。</p>
            </li>
          </ol>
          <div>
            <a href="/studio/credits.txt" target="_blank" rel="noreferrer">
              素材署名 ↗
            </a>
            <button onClick={() => setGuide(false)}>知道了</button>
          </div>
        </div>
      </Dialog>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main className={styles.main}>
        <Suspense fallback={<div className={styles.loading}>正在打开工作室…</div>}>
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
