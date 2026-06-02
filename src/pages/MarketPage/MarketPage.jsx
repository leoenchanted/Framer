import MarketTitle from './MarketTitle.jsx';
import TemplateGrid from './TemplateGrid.jsx';
import styles from './MarketPage.module.css';

export default function MarketPage({ mode = 'public' }) {
  return (
    <div className={styles.page}>
      <MarketTitle mode={mode} />
      <TemplateGrid mode={mode} />
    </div>
  );
}
