import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import MarketTitle from './MarketTitle.jsx';
import TemplateGrid from './TemplateGrid.jsx';
import registry from '../../templates/registry.js';
import styles from './MarketPage.module.css';

export default function MarketPage({ mode = 'public' }) {
  const location = useLocation();
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (location.hash === '#templates') document.getElementById('templates')?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.key, location.hash]);
  return (
    <div className={styles.page}>
      <MarketTitle mode={mode} />
      <section id="templates" aria-labelledby="index-title">
        <div className={styles.bar}>
          <h2 id="index-title">模板目录</h2>
          <span>TEMPLATE INDEX</span>
          <small>
            {String(registry.filter(t => t.visibility === mode).length).padStart(2, '0')} 款版式
          </small>
        </div>
        <input
          className={styles.search}
          type="search"
          aria-label="搜索模板或发布平台"
          placeholder="搜索模板或发布平台"
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
        <TemplateGrid mode={mode} query={query} />
      </section>
      <footer className={styles.footer}>
        <b>FRAME.OS</b>
        <a href="/studio/credits.txt" target="_blank" rel="noreferrer">
          素材署名 ↗
        </a>
      </footer>
    </div>
  );
}
