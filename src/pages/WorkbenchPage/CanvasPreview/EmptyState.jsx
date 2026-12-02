import TemplateSample from '../../MarketPage/TemplateSample.jsx';
import styles from './EmptyState.module.css';
export default function EmptyState({ template }) {
  return (
    <div className={styles.state}>
      <div className={styles.sample}>
        <TemplateSample id={template.id} paper={template.thumbnailStyle.bgColor} />
      </div>
      <p>
        <b>{template.name}</b>
        <span>版式示例</span>
      </p>
      <small>
        {template.emptyHint || '导入照片，预览你的成片。'}
      </small>
    </div>
  );
}
