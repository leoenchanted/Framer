import styles from './EmptyState.module.css';

export default function EmptyState({ template }) {
  function chooseImage() {
    document.getElementById('image-upload')?.click();
  }

  return (
    <div className={styles.state}>
      <div className={styles.index}>A<span>/</span>01</div>
      <h3 className={styles.title}>{template?.batch ? '放入照片' : '放入一张照片'}</h3>
      <p className={styles.desc}>
        {template?.emptyHint || '支持 JPG、PNG、WEBP。图片只在当前浏览器中读取。'}
      </p>
      <button type="button" className={styles.chooseButton} onClick={chooseImage}>
        选择照片
      </button>
    </div>
  );
}
