import registry from '../../templates/registry.js';
import TemplateCard from './TemplateCard.jsx';
import styles from './TemplateGrid.module.css';

export default function TemplateGrid({ mode = 'public', query = '' }) {
  const search = query.trim().toLowerCase();
  const templates = registry
    .filter(template => {
      if (template.visibility !== mode) return false;
      return (
        !search ||
        [template.name, template.tag, template.description, ...template.capabilities].some(value =>
          value.toLowerCase().includes(search)
        )
      );
    })
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <>
      {templates.length === 0 ? (
        <div className={styles.empty}>{search ? '没有找到匹配的模板。' : '等待模板上线。'}</div>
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
