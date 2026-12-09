import { useId } from 'react';
import styles from './Input.module.css';

export default function Input({
  label,
  type = 'text',
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
  className = '',
  ...inputProps
}) {
  const id = useId();
  return (
    <div className={styles.wrapper}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <input
        id={id}
        {...inputProps}
        className={`${styles.input} ${className}`}
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
      />
    </div>
  );
}
