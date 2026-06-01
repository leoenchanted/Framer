import registry from '../../templates/registry.js';
import TemplateCard from './TemplateCard.jsx';
import styles from './TemplateGrid.module.css';

export default function TemplateGrid() {
  return (
    <div className={styles.grid}>
      {registry.map((tmpl) => (
        <TemplateCard key={tmpl.id} template={tmpl} />
      ))}
    </div>
  );
}
