import styles from './MarketTitle.module.css';

export default function MarketTitle({ mode = 'public' }) {
  const isHiddenMarket = mode === 'hidden';

  return (
    <div className={styles.intro}>
      <div className={styles.number}>
        {isHiddenMarket ? 'H' : '01'}
        <small>{isHiddenMarket ? 'TEST BEFORE RELEASE' : 'SELECT A FORMAT'}</small>
      </div>
      <div className={styles.copy}>
        <h1>{isHiddenMarket ? '未发布模板的校样工作区' : '让照片先进入一个清晰的版面'}</h1>
        <p>
          {isHiddenMarket
            ? '这里展示未开放模板，用来单独测试、精修、验收后再放回正式市场。'
            : '选择模板后进入工作台。上传、主色提取、比例调整与高清导出都在浏览器本地完成。'}
        </p>
      </div>
    </div>
  );
}
