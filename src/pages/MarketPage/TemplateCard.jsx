import { useId, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { OpticalLink, useOptics } from '../../components/optics/OpticalStudio.jsx';
import TemplateSample from './TemplateSample.jsx';

export default function TemplateCard({ template, details, routeState, onInfo }) {
  const description = details?.desc || template.description;
  const descriptionId = useId();
  const descriptionNode = useRef(null);
  const [truncated, setTruncated] = useState(false);
  const card = useRef(null);
  const tilt = useRef(null);
  const { reduced, setAccent } = useOptics();

  useLayoutEffect(() => {
    const node = descriptionNode.current;
    const measure = () => setTruncated(node.scrollHeight > node.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    document.fonts?.addEventListener('loadingdone', measure);
    return () => {
      observer.disconnect();
      document.fonts?.removeEventListener('loadingdone', measure);
    };
  }, [description]);

  useLayoutEffect(() => {
    if (reduced) return;
    const node = card.current;
    const context = gsap.context(() => {
      const timing = { duration: 0.45, ease: 'power3.out' };
      tilt.current = [
        gsap.quickTo(node, 'rotationX', timing),
        gsap.quickTo(node, 'rotationY', timing),
      ];
    });
    return () => {
      tilt.current = null;
      context.revert();
      setAccent(null);
    };
  }, [reduced, setAccent]);

  function move(event) {
    if (reduced || event.pointerType === 'touch') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    tilt.current?.[0]((0.5 - y) * 10);
    tilt.current?.[1]((x - 0.5) * 10);
    card.current.style.setProperty('--mx', `${x * 100}%`);
    card.current.style.setProperty('--my', `${y * 100}%`);
  }

  return (
    <div className="tpl-card-wrap">
      <article
        className="tpl-card"
        ref={card}
        data-template-card
        data-id={template.id}
        data-cursor="card"
        onPointerEnter={() => setAccent(details?.accentRGB)}
        onPointerMove={move}
        onPointerLeave={() => {
          tilt.current?.forEach(reset => reset(0));
          setAccent(null);
        }}
      >
        <div className="tpl-card-glare" aria-hidden="true" />
        <div className="tpl-preview-box" aria-hidden="true">
          <TemplateSample id={template.id} />
        </div>
        <div className="tpl-meta">
          <div>
            <h3 className="tpl-title">{template.name}</h3>
            <p className="tpl-desc" id={descriptionId} ref={descriptionNode}>
              {description}
            </p>
          </div>
          {truncated && (
            <p className="tpl-desc-tooltip" aria-hidden="true">
              {description}
            </p>
          )}
          <button
            className="tpl-info-btn"
            type="button"
            data-cursor="magnet"
            title="查看详情"
            aria-label={`查看 ${template.name} 的模板说明`}
            onClick={onInfo}
          >
            i
          </button>
        </div>
        <div className="tpl-footer">
          <div className="tpl-tags">
            {(details?.tags || []).map(tag => (
              <span key={tag} className="tpl-tag">
                {tag}
              </span>
            ))}
          </div>
          <span className="tpl-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
        <OpticalLink
          className="tpl-card-link"
          to={'/edit/' + template.id}
          state={routeState}
          aria-label={template.name}
          aria-describedby={descriptionId}
        />
      </article>
    </div>
  );
}
