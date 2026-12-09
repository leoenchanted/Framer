import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const disperse = [
  [-75, -50],
  [95, -30],
  [-45, 70],
  [65, -70],
];

export function useGalleryMotion(scope, reduced) {
  useLayoutEffect(() => {
    if (reduced || !scope.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const root = scope.current;
    const stage = root.querySelector('.hero-stage-wrap');
    const hero = root.querySelector('.hero-section');
    const track = root.querySelector('.marquee-track');
    const grid = root.querySelector('.template-grid');
    const meter = root.querySelector('.focal-track');
    const needle = meter.querySelector('#focal-needle');
    const marks = [...meter.querySelectorAll('.focal-mark')];
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };

    let position = 0,
      speed = 0.65,
      direction = 1,
      lastScroll = window.scrollY;
    let skewTimer, skew, movers;
    function marquee(_time, delta) {
      const half = track.scrollWidth / 2;
      if (!half) return;
      const frames = Math.min(3, delta / (1000 / 60));
      position = gsap.utils.wrap(-half, 0, position - speed * direction * frames);
      track.style.transform = `translate3d(${position}px, 0, 0)`;
      speed += (0.65 - speed) * 0.06;
    }

    function drawMeter() {
      const total = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const progress = gsap.utils.clamp(0, 1, scrollY / total);
      needle.style.transform = `translateY(${progress * Math.max(0, meter.offsetHeight - 6)}px)`;
      const index = Math.round(progress * (marks.length - 1));
      marks.forEach((mark, i) => mark.classList.toggle('active', i === index));
    }

    const context = gsap.context(() => {
      gsap.from('.hero-line-inner', {
        yPercent: 112,
        duration: 0.95,
        stagger: 0.1,
        delay: 0.25,
        ease: 'power4.out',
      });
      gsap.from(['.hero-kicker', '.hero-desc', '.hero-actions'], {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.48,
        ease: 'power3.out',
      });
      skew = gsap.quickTo(grid, 'skewY', { duration: 0.45, ease: 'power3.out' });
      movers = [...stage.querySelectorAll('.specimen')].map((element, i) => {
        const motion = { x: 0, y: 0, breath: 0, scroll: 0 };
        const [sx, sy] = disperse[i];
        const paint = () => {
          element.style.translate = `${motion.x + motion.scroll * sx}px ${motion.y + motion.breath + motion.scroll * sy}px`;
        };
        gsap.to(motion, {
          breath: 8 + i * 2,
          duration: 2.6 + i * 0.4,
          yoyo: true,
          repeat: -1,
          ease: 'sine.inOut',
          onUpdate: paint,
        });
        gsap.to(motion, {
          scroll: 1,
          ease: 'none',
          onUpdate: () => {
            element.style.opacity = 1 - motion.scroll * 0.8;
            paint();
          },
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 },
        });
        const timing = { duration: 0.65, ease: 'power3.out', onUpdate: paint };
        return {
          element,
          depth: Number(element.dataset.depth),
          x: gsap.quickTo(motion, 'x', timing),
          y: gsap.quickTo(motion, 'y', timing),
        };
      });
    }, root);

    stage.addEventListener(
      'pointermove',
      event => {
        if (event.pointerType === 'touch') return;
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        movers.forEach(mover => {
          mover.x(x * 38 * mover.depth);
          mover.y(y * 28 * mover.depth);
        });
      },
      options
    );
    stage.addEventListener(
      'pointerleave',
      () =>
        movers.forEach(mover => {
          mover.x(0);
          mover.y(0);
        }),
      options
    );
    window.addEventListener(
      'scroll',
      () => {
        const delta = scrollY - lastScroll;
        lastScroll = scrollY;
        if (Math.abs(delta) > 0.5) {
          speed = Math.min(6.5, 0.65 + Math.abs(delta) * 0.14);
          direction = Math.sign(delta);
        }
        skew(gsap.utils.clamp(-2.2, 2.2, delta * 0.035));
        clearTimeout(skewTimer);
        skewTimer = setTimeout(() => skew(0), 120);
        drawMeter();
      },
      options
    );
    window.addEventListener('resize', drawMeter, options);
    gsap.ticker.add(marquee);
    drawMeter();

    return () => {
      events.abort();
      clearTimeout(skewTimer);
      gsap.ticker.remove(marquee);
      context.revert();
      track.style.removeProperty('transform');
      movers.forEach(({ element }) => {
        element.style.removeProperty('translate');
        element.style.removeProperty('opacity');
      });
    };
  }, [scope, reduced]);
}
