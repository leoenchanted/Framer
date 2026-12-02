import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import TemplateSample from './TemplateSample.jsx';
import styles from './TemplateCard.module.css';

const captions = {
  'swipe-collage': '把一幅连续构图切成可左右滑动的轮播图。',
  'social-canvas': '保留完整原片，用相纸留白适配发布画幅。',
  'film-roll': '将多张照片串成一卷 135 或 120 胶片。',
  'palette-card': '取一抹画面主色，与照片并排装帧。',
  'camera-print': '把原片、实体机身与拍摄参数印在一起。',
};
export default function TemplateCard({ template, marketMode }) {
  const { dispatch } = useEditor();
  const [info, setInfo] = useState(false);
  return (
    <article className={styles.card}>
      <Link
        to={'/edit/' + template.id}
        state={{ returnTo: marketMode === 'hidden' ? '/hide' : '/' }}
        onClick={() =>
          dispatch({
            type: 'SELECT_TEMPLATE',
            payload: { templateId: template.id, defaultSettings: template.defaultSettings },
          })
        }
      >
        <div className={styles.preview}>
          <TemplateSample id={template.id} paper={template.thumbnailStyle.bgColor} />
        </div>
        <div className={styles.info}>
          <span className={styles.tag}>{template.tag}</span>
          <h3>
            {template.name}
            <span aria-hidden="true">↗</span>
          </h3>
          <p>{captions[template.id] || template.description}</p>
        </div>
      </Link>
      <button
        type="button"
        className={styles.infoButton}
        onClick={() => setInfo(true)}
        aria-label={'查看 ' + template.name + ' 的模板说明'}
      >
        !
      </button>
      <Dialog open={info} onClose={() => setInfo(false)} label={template.name + '说明'}>
        <div className={styles.dialogHeader}>
          <small>{template.tag}</small>
          <button aria-label="关闭说明" onClick={() => setInfo(false)}>
            ×
          </button>
        </div>
        <h2>{template.name}</h2>
        <p className={styles.dialogText}>{template.description}</p>
        <ul className={styles.capabilityList}>
          {template.capabilities.map(item => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Dialog>
    </article>
  );
}
