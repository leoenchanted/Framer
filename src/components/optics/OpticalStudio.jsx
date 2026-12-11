import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import StudioIcon from '../ui/StudioIcon.jsx';
import { mountOpticalBackground } from './opticalBackground.js';
import { mountOpticalCursor } from './opticalCursor.js';

const OpticalContext = createContext(null);
const motion = '(prefers-reduced-motion: reduce)';

function readTheme() {
  try {
    return localStorage.getItem('framekit-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function OpticalStudio({ children }) {
  const location = useLocation();
  const editor = location.pathname.startsWith('/edit/');
  const navigate = useNavigate();
  const [theme, setTheme] = useState(readTheme);
  const [reduced, setReduced] = useState(() => matchMedia(motion).matches);
  const canvas = useRef(null);
  const aperture = useRef(null);
  const curtain = useRef(null);
  const shutter = useRef(null);
  const dot = useRef(null);
  const ring = useRef(null);
  const ringLabel = useRef(null);
  const coordinate = useRef(null);
  const engine = useRef(null);
  const transition = useRef(null);
  const previousRoute = useRef(location.pathname);
  const toastTimeout = useRef(null);
  const [message, setMessage] = useState('');
  const appearance = useRef(null);
  appearance.current = { dark: theme === 'dark', editor };

  useEffect(() => {
    const query = matchMedia(motion);
    const change = () => setReduced(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  useLayoutEffect(() => {
    const { dark, editor } = appearance.current;
    const layer = mountOpticalBackground(canvas.current, dark, editor, reduced);
    engine.current = layer;
    return () => {
      engine.current = null;
      layer?.dispose();
    };
  }, [reduced]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    engine.current?.setTheme(theme === 'dark');
    try {
      localStorage.setItem('framekit-theme', theme);
    } catch {
      /* Theme still works for this session. */
    }
  }, [theme]);

  useLayoutEffect(() => {
    document.body.classList.toggle('mode-editor', editor);
    engine.current?.setLowPower(editor);
    return () => document.body.classList.remove('mode-editor');
  }, [editor]);

  useLayoutEffect(() => {
    const previous = previousRoute.current;
    previousRoute.current = location.pathname;
    if (reduced || previous === location.pathname || transition.current?.isActive()) return;
    if (!editor && !previous.startsWith('/edit/')) return;
    transition.current = gsap.fromTo(
      curtain.current,
      { clipPath: 'inset(0% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.24, ease: 'power3.out' }
    );
  }, [location.pathname, editor, reduced]);

  useLayoutEffect(() => {
    if (reduced) return;
    const panel = shutter.current;
    const blades = panel.children;
    const context = gsap.context(() => {
      gsap
        .timeline()
        .to(blades[0], { yPercent: -100, duration: 0.6, ease: 'power4.inOut' }, 0.05)
        .to(blades[1], { yPercent: 100, duration: 0.6, ease: 'power4.inOut' }, 0.05)
        .set(panel, { display: 'none' });
    }, panel);
    return () => context.revert();
  }, [reduced]);

  useLayoutEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine)');
    let unmount;
    const sync = () => {
      unmount?.();
      unmount =
        !reduced && query.matches
          ? mountOpticalCursor(dot.current, ring.current, ringLabel.current, coordinate.current, {
              editor,
            })
          : undefined;
    };
    sync();
    query.addEventListener('change', sync);
    return () => {
      query.removeEventListener('change', sync);
      unmount?.();
    };
  }, [editor, reduced]);

  useEffect(() => {
    const mask = aperture.current;
    return () => {
      gsap.killTweensOf(mask);
      transition.current?.kill();
      clearTimeout(toastTimeout.current);
    };
  }, []);

  const setAccent = useCallback(rgb => engine.current?.setAccent(rgb), []);
  function showToast(text) {
    clearTimeout(toastTimeout.current);
    setMessage(text);
    toastTimeout.current = setTimeout(() => setMessage(''), 2400);
  }

  function toggleTheme(event) {
    const next = theme === 'light' ? 'dark' : 'light';
    if (reduced) {
      setTheme(next);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const mask = aperture.current;
    gsap.killTweensOf(mask);
    mask.style.background = next === 'dark' ? '#08080A' : '#F5F4F0';
    gsap.fromTo(
      mask,
      { opacity: 1, clipPath: `circle(0px at ${x}px ${y}px)` },
      {
        clipPath: `circle(${radius}px at ${x}px ${y}px)`,
        duration: 0.52,
        ease: 'power3.inOut',
        onComplete: () => {
          setTheme(next);
          gsap.to(mask, { opacity: 0, duration: 0.28, ease: 'power2.out' });
        },
      }
    );
  }

  function open(to, options) {
    const targetPath = to.split(/[?#]/)[0];
    const animate =
      !reduced && targetPath !== location.pathname && (editor || targetPath.startsWith('/edit/'));
    if (!animate) {
      navigate(to, options);
      return;
    }
    const screen = curtain.current;
    transition.current?.kill();
    transition.current = gsap
      .timeline()
      .fromTo(
        screen,
        { clipPath: 'inset(0% 100% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.18,
          ease: 'power3.in',
        }
      )
      .call(() => navigate(to, options))
      .to(screen, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.24, ease: 'power3.out' });
  }

  return (
    <OpticalContext.Provider value={{ theme, reduced, toggleTheme, open, setAccent, showToast }}>
      <canvas id="webgl-bg" ref={canvas} aria-hidden="true" />
      {!reduced && (
        <div id="opening-shutter" ref={shutter} aria-hidden="true">
          <div className="shutter-blade" id="blade-top" />
          <div className="shutter-blade" id="blade-bottom" />
        </div>
      )}
      <div id="optical-curtain" ref={curtain} aria-hidden="true" />
      <div id="theme-aperture" ref={aperture} aria-hidden="true" />
      <div id="opt-cursor-dot" ref={dot} aria-hidden="true" />
      <div id="opt-cursor-ring" ref={ring} aria-hidden="true">
        {['tl', 'tr', 'bl', 'br'].map(corner => (
          <span className={'cur-bracket cur-' + corner} key={corner} />
        ))}
        <span className="cur-label" id="cur-label" ref={ringLabel}>
          OPEN ↗
        </span>
        <span className="cur-coord" id="cur-coord" ref={coordinate}>
          AF-C
        </span>
      </div>
      <div id="toast-box" role="status" className={message ? 'show' : ''}>
        {message}
      </div>
      {children}
    </OpticalContext.Provider>
  );
}

export function useOptics() {
  return useContext(OpticalContext);
}

export function OpticalLink({ to, state, ...props }) {
  const { open } = useOptics();
  return (
    <Link
      {...props}
      to={to}
      state={state}
      onClick={event => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        event.preventDefault();
        open(to, { state });
      }}
    />
  );
}

export function ThemeButton({ id }) {
  const { theme, toggleTheme } = useOptics();
  return (
    <button
      type="button"
      className="theme-toggle-btn"
      id={id}
      data-cursor="magnet"
      title="切换明暗主题"
      aria-label="切换明暗主题"
      aria-pressed={theme === 'dark'}
      onClick={toggleTheme}
    >
      <StudioIcon name="theme" />
      <span className="theme-label">{theme === 'dark' ? '明亮' : '暗房'}</span>
    </button>
  );
}
