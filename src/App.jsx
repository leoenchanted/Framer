import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import styles from './App.module.css';

const MarketPage = lazy(() => import('./pages/MarketPage/MarketPage.jsx'));
const WorkbenchPage = lazy(() => import('./pages/WorkbenchPage/WorkbenchPage.jsx'));

function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        FRAME<span className={styles.accent}>.OS</span>
      </div>
      <div className={styles.status}>SYS_STATUS: ACTIVE // V1.0</div>
    </header>
  );
}

export default function App() {
  return (
    <>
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
