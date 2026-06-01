import styles from './MarketTitle.module.css';

export default function MarketTitle() {
  return (
    <div className={styles.box}>
      <h2 className={styles.heading}>选择边框版式 Presets Market</h2>
      <p className={styles.subtitle}>
        点击下方经过极致视觉调校的模版卡片，即刻进入大师级工作台
      </p>
    </div>
  );
}
