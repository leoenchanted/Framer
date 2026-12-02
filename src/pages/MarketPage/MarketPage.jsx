import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useLocation } from 'react-router-dom';
import registry from '../../templates/registry.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import MarketTitle from './MarketTitle.jsx';
import TemplateGrid from './TemplateGrid.jsx';
import styles from './MarketPage.module.css';

export default function MarketPage({ mode = 'public' }) {
  const pageRef = useRef(null);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const templateCount = useMemo(
    () => registry.filter((template) => template.visibility === mode).length,
    [mode]
  );

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {
      const cardEntries = gsap.utils.toArray('[data-template-card-entry]');
      gsap.set(cardEntries, { willChange: 'transform,opacity' });

      const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });
      timeline
        .from(`.${styles.issueStrip}`, { y: 8, opacity: 0, duration: 0.34 })
        .from(`.${styles.introRow}`, { y: 12, opacity: 0, duration: 0.4 }, '-=0.27')
        .from(`.${styles.sectionHeading}`, { y: 8, opacity: 0, duration: 0.28 }, '-=0.24')
        .fromTo(cardEntries, {
          y: 16,
          opacity: 0,
        }, {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity,willChange',
        }, '-=0.18')
        .from(`.${styles.footer}`, { y: 10, opacity: 0, duration: 0.35 }, '-=0.26');
    }, pageRef);

    return () => context.revert();
  }, [mode]);

  useLayoutEffect(() => {
    if (location.hash === '#templates') {
      document.getElementById('templates')?.scrollIntoView({ block: 'start' });
    } else {
      pageRef.current?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, [location.key, location.hash]);

  return (
    <div ref={pageRef} className={styles.page} data-market-page>
      <div className={styles.shell}>
        <div className={styles.issueStrip}>
          <span className={styles.issue}>{mode === 'hidden' ? 'Lab 01' : 'Issue 01'}</span>
          <span>Photo layout tools for publishing</span>
          <span>2026 / Browser Edition</span>
        </div>

        <div className={styles.introRow}>
          <MarketTitle mode={mode} />
          <label className={styles.search}>
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="搜索模板或发布平台"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索模板或发布平台"
            />
          </label>
        </div>

        <section id="templates" aria-label="模板目录">
          <div className={styles.sectionHeading}>
            <strong>{mode === 'hidden' ? 'Testing Templates' : 'Available Templates'}</strong>
            <span>{String(templateCount).padStart(2, '0')} Formats</span>
          </div>
          <TemplateGrid mode={mode} query={query} />
        </section>

        <footer className={styles.footer}>
          <span>Photos stay in your browser</span>
          <span className={styles.footerAccent}>Canvas Export</span>
          <span className={styles.footerRight}>Preview ≠ Output Resolution</span>
        </footer>
      </div>
    </div>
  );
}
