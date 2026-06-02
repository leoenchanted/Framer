import styles from './MarketTitle.module.css';

export default function MarketTitle({ mode = 'public' }) {
  const isHiddenMarket = mode === 'hidden';

  return (
    <div className={styles.box}>
      <div className={styles.kicker}>
        {isHiddenMarket ? 'HIDDEN TEST LAB' : 'PUBLIC TEMPLATE MARKET'}
      </div>
      <h2 className={styles.heading}>
        {isHiddenMarket ? '隐藏模板测试区 Hidden Market' : '选择边框版式 Presets Market'}
      </h2>
      <p className={styles.subtitle}>
        {isHiddenMarket
          ? '这里展示未开放模板，用来单独测试、精修、验收后再放回正式市场'
          : '当前只展示已验收模板，点击卡片进入独立工作台'}
      </p>
    </div>
  );
}
