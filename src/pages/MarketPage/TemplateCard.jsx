import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import styles from './TemplateCard.module.css';

export default function TemplateCard({ template, marketMode = 'public' }) {
  const navigate = useNavigate();
  const { dispatch } = useEditor();
  const [showInfo, setShowInfo] = useState(false);

  function handleClick() {
    dispatch({
      type: 'SELECT_TEMPLATE',
      payload: {
        templateId: template.id,
        defaultSettings: template.defaultSettings,
      },
    });
    navigate(`/edit/${template.id}`, {
      state: { returnTo: marketMode === 'hidden' ? '/hide' : '/' },
    });
  }

  function openInfo(e) {
    e.stopPropagation();
    setShowInfo(true);
  }

  function closeInfo() {
    setShowInfo(false);
  }

  const { thumbnailStyle } = template;
  const capabilities = template.capabilities || [];

  return (
    <>
      <div className={styles.card} onClick={handleClick}>
        <button
          type="button"
          className={styles.infoButton}
          onClick={openInfo}
          aria-label={`查看 ${template.name} 的模板说明`}
          title="查看模板说明"
        >
          !
        </button>
        {marketMode === 'hidden' && <span className={styles.hiddenFlag}>TESTING</span>}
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

      <Dialog open={showInfo} onClose={closeInfo}>
        <div className={styles.dialogHeader}>
          <span className={styles.dialogTag}>{template.tag}</span>
          <button type="button" className={styles.closeButton} onClick={closeInfo}>
            ×
          </button>
        </div>
        <h3 className={styles.dialogTitle}>{template.name}</h3>
        <p className={styles.dialogText}>
          {template.description || '这个模板还在测试中，等待补充具体效果说明。'}
        </p>
        {capabilities.length > 0 && (
          <ul className={styles.capabilityList}>
            {capabilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </Dialog>
    </>
  );
}
