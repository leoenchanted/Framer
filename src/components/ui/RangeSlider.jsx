import styles from './RangeSlider.module.css';

export default function RangeSlider({ value, min, max, step = 1, onChange, label }) {
  return (
    <div className={styles.wrapper}>
      <input
        type="range"
        aria-label={label}
        className={styles.slider}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className={styles.value}>{value}</span>
    </div>
  );
}
