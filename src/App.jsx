import { lazy, Suspense, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Dialog from './components/ui/Dialog.jsx';
import { OpticalLink, OpticalStudio, ThemeButton } from './components/optics/OpticalStudio.jsx';

const MarketPage = lazy(() => import('./pages/MarketPage/MarketPage.jsx'));
const Workbench = lazy(() => import('./pages/WorkbenchPage/WorkbenchPage.jsx'));

function Header() {
  const { pathname } = useLocation();
  const [guide, setGuide] = useState(false);
  const lab = pathname === '/hide';
  return (
    <>
      <header className="top-nav">
        <OpticalLink className="nav-brand" to="/" data-cursor="magnet">
          <span className="nav-brand-dot" />
          <span className="nav-brand-name">FRAMEKIT</span>
        </OpticalLink>
        <div className="nav-right">
          <nav className="nav-links" aria-label="主导航">
            <OpticalLink
              to="/"
              id="nav-public"
              className={'nav-link' + (lab ? '' : ' active')}
              data-cursor="magnet"
            >
              模板目录
            </OpticalLink>
            <OpticalLink
              to="/hide"
              id="nav-lab"
              className={'nav-link' + (lab ? ' active' : '')}
              data-cursor="magnet"
            >
              实验区
            </OpticalLink>
            <button
              type="button"
              className="nav-link"
              id="nav-guide"
              data-cursor="magnet"
              onClick={() => setGuide(true)}
            >
              使用说明
            </button>
          </nav>
          <ThemeButton id="nav-theme-btn" />
        </div>
      </header>
      <Dialog open={guide} onClose={() => setGuide(false)} label="使用说明">
        <div className="modal-head">
          <h2 className="modal-title">使用说明</h2>
          <button
            className="modal-close"
            data-cursor="magnet"
            onClick={() => setGuide(false)}
            aria-label="关闭使用说明"
          >
            ✕
          </button>
        </div>
        <div className="guide-copy">
          <p>
            <strong>1. 本地渲染</strong>：所有照片解析、主色提取、EXIF
            读取与高像素导出均在浏览器本地完成。
          </p>
          <p>
            <strong>2. 明亮与暗房双模式</strong>
            ：点击右上角主题按钮可随时切换，自动记忆您的偏好设置。
          </p>
          <p>
            <strong>3. 3D 实体检视</strong>：工作台顶部可随时开启 3D
            实体检视，晃动指针查看纸张与光影立体质感。
          </p>
          <p>
            <strong>4. 快捷操作</strong>：跨屏拼图模式下支持{' '}
            <span className="tabular-nums">Ctrl/Cmd + Z</span> 撤销、拖拽移动、角点缩放、按住{' '}
            <span className="tabular-nums">Shift</span> 旋转吸附 15°。
          </p>
          <a href="/studio/credits.txt" target="_blank" rel="noreferrer">
            素材署名 ↗
          </a>
        </div>
      </Dialog>
    </>
  );
}

export default function App() {
  return (
    <OpticalStudio>
      <Header />
      <Suspense
        fallback={
          <div className="app-loading" role="status">
            正在打开工作台…
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<MarketPage key="public" mode="public" />} />
          <Route path="/hide" element={<MarketPage key="lab" mode="hidden" />} />
          <Route path="/edit/:templateId" element={<Workbench />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </OpticalStudio>
  );
}
