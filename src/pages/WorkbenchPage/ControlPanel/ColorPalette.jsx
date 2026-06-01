import styles from './ColorPalette.module.css';

export default function ColorPalette({ colors, onSelect }) {
  return (
    <div className={styles.box}>
      <div className={styles.dots}>
        {colors.map((hex, i) => (
          <button
            key={i}
            className={styles.dot}
            style={{ backgroundColor: hex }}
            title={`点击将边框切换为此色: ${hex}`}
            onClick={() => onSelect(hex)}
          />
        ))}
      </div>
      <span className={styles.hint}>点击圆点，直接切换对应的边框底色。</span>
    </div>
  );
}
