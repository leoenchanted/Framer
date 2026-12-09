import { gsap } from 'gsap';

export function mountOpticalCursor(dot, ring, label, coordinate) {
  const events = new AbortController();
  const listener = { passive: true, signal: events.signal };
  const followX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
  const followY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
  const pulses = new Set();
  let lastX = innerWidth / 2,
    lastY = innerHeight / 2;
  let magnet;

  function clearMagnet() {
    if (!magnet) return;
    gsap.to(magnet, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    magnet = undefined;
  }

  document.body.classList.add('custom-cursor-on');
  window.addEventListener(
    'pointermove',
    event => {
      if (event.pointerType === 'touch' || !(event.target instanceof Element)) return;
      const x = event.clientX,
        y = event.clientY;
      const speed = Math.min(28, Math.hypot(x - lastX, y - lastY));
      lastX = x;
      lastY = y;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      followX(x);
      followY(y);
      coordinate.textContent = `AF-C ${String(Math.round(x)).padStart(3, '0')}`;

      const target = event.target;
      const input = target.closest('input, select, textarea, [contenteditable]');
      const drag = target.closest('[data-cursor="drag"], .inspect-3d');
      const card = target.closest('[data-cursor="card"]');
      const button = target.closest('[data-cursor="magnet"]:not(:disabled)');
      dot.classList.toggle('state-dim', Boolean(input));
      ring.classList.toggle('state-dim', Boolean(input));
      // An information button takes precedence over the card it sits on.
      ring.classList.toggle('state-magnet', Boolean(button && !drag));
      ring.classList.toggle('state-card', Boolean(card && !drag && !button));
      ring.classList.toggle('state-drag', Boolean(drag));
      label.textContent = drag ? '3D / TILT' : 'OPEN ↗';
      ring.style.scale =
        drag || (card && !button) ? '1 1' : `${1 + speed * 0.008} ${1 - speed * 0.005}`;
      if (button !== magnet) clearMagnet();
      if (input || !button) return;
      magnet = button;
      const rect = button.getBoundingClientRect();
      gsap.to(button, {
        x: (x - (rect.left + rect.width / 2)) * 0.22,
        y: (y - (rect.top + rect.height / 2)) * 0.22,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    },
    listener
  );

  window.addEventListener(
    'pointerdown',
    event => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      gsap.fromTo(
        ring,
        { scale: 0.78 },
        { scale: 1, duration: 0.35, ease: 'back.out(2.2)', overwrite: 'auto' }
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
  window.addEventListener('blur', clearMagnet, listener);
  return () => {
    events.abort();
    if (magnet) gsap.set(magnet, { clearProps: 'transform' });
    gsap.killTweensOf([ring, ...pulses]);
    pulses.forEach(pulse => pulse.remove());
    document.body.classList.remove('custom-cursor-on');
  };
}
