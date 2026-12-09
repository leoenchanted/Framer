import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useEditor } from '../../context/EditorContext.jsx';
import { getTemplateById } from '../../templates/registry.js';
import StudioWorkbench from './StudioWorkbench.jsx';

export default function WorkbenchPage() {
  const { templateId } = useParams();
  const { state, dispatch } = useEditor();
  const template = getTemplateById(templateId);

  useEffect(() => {
    if (!template) return;
    dispatch({
      type: 'SELECT_TEMPLATE',
      payload: { templateId, defaultSettings: template.defaultSettings },
    });
  }, [template, templateId, dispatch]);

  if (!template) return <Navigate to="/" replace />;
  if (state.currentTemplateId !== templateId) return null;
  return <StudioWorkbench key={templateId} template={template} />;
}
