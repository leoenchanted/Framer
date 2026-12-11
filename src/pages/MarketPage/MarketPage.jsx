import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { useOptics, OpticalLink } from '../../components/optics/OpticalStudio.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import StudioIcon from '../../components/ui/StudioIcon.jsx';
import registry from '../../templates/registry.js';
import GalleryHero from './GalleryHero.jsx';
import TemplateCard from './TemplateCard.jsx';
import { cardDetails } from './cardDetails.js';
import { useGalleryMotion } from './useGalleryMotion.js';

const categories = [
  ['all', '全部'],
  ['color', '色彩'],
  ['social', '社媒'],
  ['collage', '拼图'],
  ['type', '文字'],
  ['film', '胶片'],
  ['camera', '相机'],
];
const focalLengths = [24, 35, 50, 85, 135];

export default function MarketPage({ mode }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [info, setInfo] = useState(null);
  const root = useRef(null);
  const location = useLocation();
  const { open, reduced } = useOptics();
  const lab = mode === 'hidden';
  const routeState = { returnTo: lab ? '/hide' : '/' };
  const search = query.trim().toLowerCase();
  const visible = registry
    .filter(template => template.visibility === mode)
    .filter(template => category === 'all' || cardDetails.get(template.id)?.category === category)
    .filter(
      template =>
        !search ||
        [
          template.name,
          template.tag,
          template.description,
          cardDetails.get(template.id)?.desc,
          ...template.capabilities,
        ].some(value => value?.toLowerCase().includes(search))
    )
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const browse = (behavior = reduced ? 'instant' : 'smooth') =>
    document.getElementById('catalog-section')?.scrollIntoView({ behavior });

  useLayoutEffect(() => {
    if (location.hash === '#templates')
      document.getElementById('catalog-section')?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.hash]);

  useGalleryMotion(root, reduced);
  useLayoutEffect(() => {
    if (reduced) return;
    const context = gsap.context(() => {
      const cards = root.current.querySelectorAll('.tpl-card-wrap');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { y: 38, opacity: 0, clipPath: 'inset(14% 0% 0% 0%)' },
        {
          y: 0,
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.72,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'clipPath,transform',
        }
      );
    }, root);
    return () => context.revert();
  }, [category, search, reduced]);

  return (
    <main id="gallery-view" ref={root}>
      <aside id="focal-scale" aria-hidden="true">
        <div className="focal-track" id="focal-track">
          <div id="focal-needle" />
          {focalLengths.map((length, i) => (
            <span key={length} className={'focal-mark' + (i === 0 ? ' active' : '')}>
              {length}mm
            </span>
          ))}
        </div>
      </aside>
      <GalleryHero
        onBrowse={() => browse()}
        onDemo={() => open('/edit/palette-card', { state: { ...routeState, demo: true } })}
        routeState={routeState}
      />
      <section className="catalog-section" id="catalog-section" aria-labelledby="catalog-heading">
        <div className="catalog-header">
          <div>
            <h2 className="catalog-heading" id="catalog-heading">
              {lab ? '实验区模板' : '精选排版模板'}
            </h2>
          </div>
          <div className="catalog-controls">
            <div className="filter-pills" id="category-pills" role="group" aria-label="模板分类">
              {categories.map(([id, name]) => (
                <button
                  type="button"
                  key={id}
                  className={'filter-pill' + (category === id ? ' active' : '')}
                  data-cat={id}
                  data-cursor="magnet"
                  aria-pressed={category === id}
                  onClick={() => setCategory(id)}
                >
                  {name}
                </button>
              ))}
            </div>
            <label className="search-box">
              <StudioIcon name="search" />
              <input
                type="search"
                className="search-input"
                id="template-search"
                aria-label="搜索模板或发布平台"
                placeholder="搜索模板..."
                value={query}
                onChange={event => setQuery(event.target.value)}
              />
            </label>
          </div>
        </div>
        <div className="template-grid" id="template-grid">
          {visible.map(template => (
            <TemplateCard
              key={template.id}
              template={template}
              details={cardDetails.get(template.id)}
              routeState={routeState}
              onInfo={() => setInfo(template)}
            />
          ))}
          {!visible.length && <p className="catalog-empty">没有找到匹配的模板。</p>}
        </div>
      </section>
      <Dialog open={Boolean(info)} onClose={() => setInfo(null)} label={info?.name + '说明'}>
        {info && (
          <>
            <div className="modal-head">
              <h2 className="modal-title">{info.name}</h2>
              <button
                type="button"
                className="modal-close"
                aria-label="关闭说明"
                data-cursor="magnet"
                onClick={() => setInfo(null)}
              >
                ✕
              </button>
            </div>
            <p className="catalog-info-desc">
              {cardDetails.get(info.id)?.desc || info.description}
            </p>
            <ul className="catalog-info-features">
              {info.capabilities.map(item => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
            <OpticalLink
              className="btn-primary catalog-info-open"
              to={'/edit/' + info.id}
              state={routeState}
              data-cursor="magnet"
            >
              进入工作台
            </OpticalLink>
          </>
        )}
      </Dialog>
    </main>
  );
}
