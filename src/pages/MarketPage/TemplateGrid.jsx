import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import registry from '../../templates/registry.js';
import { prefersReducedMotion } from '../../utils/motion.js';
import TemplateCard from './TemplateCard.jsx';
import styles from './TemplateGrid.module.css';

export default function TemplateGrid({ mode = 'public', query = '' }) {
  const gridRef = useRef(null);
  const normalizedQuery = query.trim().toLowerCase();
  const templates = registry.filter((template) => {
    if (template.visibility !== mode) return false;
    if (!normalizedQuery) return true;

    return [
      template.name,
      template.tag,
      template.description,
      ...(template.capabilities || []),
    ].some((value) => String(value || '').toLowerCase().includes(normalizedQuery));
  }).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  useLayoutEffect(() => {
    if (!normalizedQuery || !gridRef.current || prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {
      gsap.fromTo(
        gridRef.current.children,
        { y: 8, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.22, stagger: 0.04, ease: 'power2.out' }
      );
    }, gridRef);

    return () => context.revert();
  }, [mode, normalizedQuery]);

  return (
    <>
      {templates.length === 0 ? (
        <div className={styles.empty}>
          {normalizedQuery ? '没有找到匹配的模板。' : '等待模板上线。'}
        </div>
      ) : (
        <div ref={gridRef} className={styles.grid}>
          {templates.map((tmpl, index) => (
            <TemplateCard
              key={tmpl.id}
              template={tmpl}
              marketMode={mode}
              index={index}
            />
          ))}
        </div>
      )}
    </>
  );
}
