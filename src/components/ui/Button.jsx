import styles from './Button.module.css';

export default function Button({ children, variant = 'default', onClick, className = '', ...props }) {
  const isSmall = className.split(/\s+/).includes('small');
  const cls = `${styles.btn} ${styles[variant]} ${isSmall ? styles.small : ''} ${className}`;
  return (
    <button className={cls} onClick={onClick} {...props}>
      {children}
    </button>
  );
}
