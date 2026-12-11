import { gsap } from 'gsap';
import { frameCallback } from '../../utils/frameCallback.js';

const magnetEase = { duration: 0.18, ease: 'power2.out' };

export function mountOpticalCursor(dot, ring, label, coordinate, { editor = false } = {}) {
  const events = new AbortController();
  const listener = { passive: true, signal: events.signal };
  const pulses = new Set();
  const returns = new Map();
  let visible = false;
  let lastX = 0,
    lastY = 0,
    lastTarget;
  let state = '',
    lastReadout = -Infinity,
    readoutX;
  let magnet,
    measureMagnet = false;
  let clickBounce;

  function releaseMagnet() {
    if (!magnet) return;
    const { element, x, y } = magnet;
    x.tween.kill();
    y.tween.kill();
    returns.set(
      element,
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.4,
        ease: 'elastic.out(1, 0.45)',
        onComplete: () => returns.delete(element),
      })
    );
    magnet = undefined;
  }

  function updateTarget(target) {
    lastTarget = target;
    const input = target.closest('input, select, textarea, [contenteditable]');
    const drag = !editor && target.closest('[data-cursor="drag"], .inspect-3d');
    const button =
      !editor && !input ? target.closest('[data-cursor="magnet"]:not(:disabled)') : undefined;
    const card = !editor && target.closest('[data-cursor="card"]');
    const next = input ? 'dim' : drag ? 'drag' : button ? 'magnet' : card ? 'card' : '';

    if (button !== magnet?.element) {
      releaseMagnet();
      if (button) {
        returns.get(button)?.kill();
        returns.delete(button);
        magnet = {
          element: button,
          x: gsap.quickTo(button, 'x', magnetEase),
          y: gsap.quickTo(button, 'y', magnetEase),
        };
        measureMagnet = true;
      }
    }
    if (next !== state) {
      state = next;
      ring.className = state ? 'state-' + state : '';
      dot.classList.toggle('state-dim', state === 'dim');
      label.textContent = state === 'drag' ? '3D / TILT' : 'OPEN ↗';
      lastReadout = -Infinity;
    }
  }

  const paint = frameCallback((x, y, target) => {
    if (target !== lastTarget || magnet?.element.disabled) updateTarget(target);

    if (magnet && measureMagnet) {
      const rect = magnet.element.getBoundingClientRect();
      const offsetX = parseFloat(gsap.getProperty(magnet.element, 'x')) || 0;
      const offsetY = parseFloat(gsap.getProperty(magnet.element, 'y')) || 0;
      magnet.centerX = rect.left + rect.width / 2 - offsetX;
      magnet.centerY = rect.top + rect.height / 2 - offsetY;
      measureMagnet = false;
    }

    // Keep both markers centered on the same pointer sample.
    const position = `${x}px ${y}px`;
    dot.style.translate = position;
    ring.style.translate = position;
    if (!editor) {
      const speed = visible ? Math.min(28, Math.hypot(x - lastX, y - lastY)) : 0;
      lastX = x;
      lastY = y;
      ring.style.scale =
        state === 'card' || state === 'drag' ? '1' : `${1 + speed * 0.008} ${1 - speed * 0.005}`;
    }

    if (!visible) {
      visible = true;
      document.body.classList.add('custom-cursor-on');
    }

    const now = performance.now();
    const roundedX = Math.round(x);
    if (!state && roundedX !== readoutX && now - lastReadout >= 40) {
      coordinate.textContent = `AF-C ${String(roundedX).padStart(3, '0')}`;
      readoutX = roundedX;
      lastReadout = now;
    }

    if (magnet) {
      magnet.x((x - magnet.centerX) * 0.22);
      magnet.y((y - magnet.centerY) * 0.22);
    }
  });

  function hide() {
    paint.cancel();
    lastTarget = undefined;
    visible = false;
    document.body.classList.remove('custom-cursor-on');
    releaseMagnet();
  }

  window.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
      paint(event.clientX, event.clientY, event.target);
    },
    listener
  );
  window.addEventListener(
    'pointerout',
    event => {
      if (!event.relatedTarget) hide();
    },
    listener
  );
  window.addEventListener('blur', hide, listener);
  const invalidateMagnet = () => {
    measureMagnet = true;
  };
  window.addEventListener('scroll', invalidateMagnet, { ...listener, capture: true });
  window.addEventListener('resize', invalidateMagnet, listener);

  window.addEventListener(
    'pointerdown',
    event => {
      if (editor || event.pointerType === 'touch' || event.button !== 0) return;
      clickBounce?.cancel();
      clickBounce = ring.animate(
        [{ scale: '0.78' }, { scale: '1.08', offset: 0.65 }, { scale: '1' }],
        {
          duration: 350,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      );

      const pulse = document.createElement('div');
      pulse.className = 'shutter-pulse';
      pulse.style.left = event.clientX + 'px';
      pulse.style.top = event.clientY + 'px';
      document.body.appendChild(pulse);
      pulses.add(pulse);
      gsap.to(pulse, {
        scale: 4.5,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
        onComplete: () => {
          pulse.remove();
          pulses.delete(pulse);
        },
      });
    },
    listener
  );

  return () => {
    events.abort();
    hide();
    clickBounce?.cancel();
    returns.forEach((animation, button) => {
      animation.kill();
      gsap.set(button, { x: 0, y: 0 });
    });
    returns.clear();
    gsap.killTweensOf([...pulses]);
    pulses.forEach(pulse => pulse.remove());
    ring.className = '';
    ring.style.removeProperty('scale');
    ring.style.removeProperty('translate');
    dot.style.removeProperty('translate');
    dot.classList.remove('state-dim');
  };
}
