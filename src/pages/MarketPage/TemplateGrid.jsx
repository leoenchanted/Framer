import registry from '../../templates/registry.js';
import TemplateCard from './TemplateCard.jsx';
import styles from './TemplateGrid.module.css';

export default function TemplateGrid({ mode = 'public' }) {
  const templates = registry
    .filter(tmpl => tmpl.visibility === mode)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <>
      {templates.length === 0 ? (
        <div className={styles.empty}>NO TEMPLATE IN THIS MARKET // 等待模板上线</div>
      ) : (
        <div className={styles.grid}>
          {templates.map(tmpl => (
            <TemplateCard key={tmpl.id} template={tmpl} marketMode={mode} />
          ))}
        </div>
      )}
    </>
  );
}
