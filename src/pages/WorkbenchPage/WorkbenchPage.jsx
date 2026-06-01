import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import { getTemplateById } from '../../templates/registry.js';
import ControlPanel from './ControlPanel/ControlPanel.jsx';
import CanvasPreview from './CanvasPreview/CanvasPreview.jsx';
import styles from './WorkbenchPage.module.css';

export default function WorkbenchPage() {
  const { templateId } = useParams();
  const { state, dispatch } = useEditor();

  const template = getTemplateById(templateId);

  useEffect(() => {
    if (template && state.currentTemplateId !== templateId) {
      dispatch({
        type: 'SELECT_TEMPLATE',
        payload: {
          templateId: template.id,
          defaultSettings: template.defaultSettings,
        },
      });
    }
  }, [templateId, template, state.currentTemplateId, dispatch]);

  if (!template) {
    return <div className={styles.notFound}>TEMPLATE NOT FOUND // 404</div>;
  }

  return (
    <div className={styles.layout}>
      <ControlPanel template={template} />
      <CanvasPreview template={template} />
    </div>
  );
}
