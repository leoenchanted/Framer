import styles from './Button.module.css';

export default function Button({ children, variant = 'default', onClick, className = '', ...props }) {
  const cls = `${styles.btn} ${styles[variant]} ${className}`;
  return (
    <button className={cls} onClick={onClick} {...props}>
      {children}
    </button>
  );
}
