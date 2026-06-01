import styles from './EmptyState.module.css';

export default function EmptyState() {
  return (
    <div className={styles.state}>
      <span className={styles.icon}>📷</span>
      <h3 className={styles.title}>工作台就绪</h3>
      <p className={styles.desc}>
        请在左侧上传照片，系统将实时进行重渲染与高级色彩映射
      </p>
    </div>
  );
}
