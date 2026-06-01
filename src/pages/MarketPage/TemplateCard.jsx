import { useNavigate } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import styles from './TemplateCard.module.css';

export default function TemplateCard({ template }) {
  const navigate = useNavigate();
  const { dispatch } = useEditor();

  function handleClick() {
    dispatch({
      type: 'SELECT_TEMPLATE',
      payload: {
        templateId: template.id,
        defaultSettings: template.defaultSettings,
      },
    });
    navigate(`/edit/${template.id}`);
  }

  const { thumbnailStyle } = template;

  return (
    <div className={styles.card} onClick={handleClick}>
      <div className={styles.preview}>
        <div
          className={styles.mock}
          style={{
            backgroundColor: thumbnailStyle.bgColor || '#ffffff',
            borderColor: thumbnailStyle.textColor || '#000000',
          }}
        >
          <div className={styles.mockImg} />
          <div
            className={styles.mockMeta}
            style={{
              color: thumbnailStyle.textColor || '#000000',
              borderTopColor: thumbnailStyle.textColor
                ? thumbnailStyle.textColor + '44'
                : '#999',
            }}
          >
            PREVIEW // TEMPLATE_{template.id.toUpperCase()}
          </div>
        </div>
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{template.name}</h3>
        <span className={styles.tag}>{template.tag}</span>
      </div>
    </div>
  );
}
