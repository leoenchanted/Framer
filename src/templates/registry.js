import { lazy } from 'react';

// Eagerly load all config files to get metadata
const configModules = import.meta.glob('./**/config.js', { eager: true });

// Lazy-load all template components
const templateComponents = import.meta.glob('./**/*.jsx');

// Eagerly load optional export modules (Canvas-based export for high quality)
const exportModules = import.meta.glob('./**/export.js', { eager: true });

const registry = [];

Object.entries(configModules).forEach(([configPath, mod]) => {
  const config = mod.default;
  const dir = configPath.replace('/config.js', '');
  const name = dir.split('/').pop();

  // Find matching component paths from the glob results
  const componentKey = `${dir}/${name}.jsx`;
  const controlsKey = `${dir}/${name}Controls.jsx`;
  const exportKey = `${dir}/export.js`;
  const exportCanvas = exportModules[exportKey]?.default || null;

  registry.push({
    id: config.id,
    name: config.name,
    tag: config.tag,
    description: config.description || '',
    capabilities: config.capabilities || [],
    visibility: config.visibility || 'hidden',
    thumbnailStyle: config.thumbnailStyle,
    defaultSettings: config.defaultSettings,
    hiddenBaseControls: config.hiddenBaseControls || [],
    colorPaletteSetting: config.colorPaletteSetting,
    fitPreview: config.fitPreview || false,
    exportStrategy: config.exportStrategy || (exportCanvas ? 'canvas' : 'html2canvas'),
    Component: lazy(templateComponents[componentKey]),
    Controls: lazy(templateComponents[controlsKey] || (() => Promise.resolve({ default: () => null }))),
    exportCanvas,
  });
});

export default registry;

export function getTemplateById(id) {
  return registry.find((t) => t.id === id);
}
