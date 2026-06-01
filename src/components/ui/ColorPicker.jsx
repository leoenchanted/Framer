import styles from './ColorPicker.module.css';

export default function ColorPicker({ value, onChange }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.swatch} style={{ backgroundColor: value }}>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={styles.input}
        />
      </div>
      <span className={styles.hex}>{value.toUpperCase()}</span>
    </div>
  );
}
