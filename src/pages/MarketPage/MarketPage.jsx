import MarketTitle from './MarketTitle.jsx';
import TemplateGrid from './TemplateGrid.jsx';
import styles from './MarketPage.module.css';

export default function MarketPage() {
  return (
    <div className={styles.page}>
      <MarketTitle />
      <TemplateGrid />
    </div>
  );
}
