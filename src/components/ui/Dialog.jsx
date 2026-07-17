import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../utils/motion.js';
import styles from './Dialog.module.css';

export default function Dialog({ open, onClose, children, className = '' }) {
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  useLayoutEffect(() => {
    if (!open || prefersReducedMotion()) return undefined;

    const context = gsap.context(() => {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.16 });
      gsap.fromTo(
        dialogRef.current,
        { y: 12, opacity: 0, scale: 0.99 },
        { y: 0, opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out' }
      );
    }, overlayRef);

    return () => context.revert();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className={styles.overlay}
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div ref={dialogRef} className={`${styles.dialog} ${className}`}>
        {children}
      </div>
    </div>,
    document.body
  );
}
