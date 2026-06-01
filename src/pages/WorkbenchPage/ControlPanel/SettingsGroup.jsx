import styles from './SettingsGroup.module.css';

export default function SettingsGroup({ label, children }) {
  return (
    <div className={styles.group}>
      <label className={styles.label}>{label}</label>
      {children}
    </div>
  );
}
