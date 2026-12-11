import { defaultPose, firstHan } from './characterLayout.js';

export default {
  id: 'single-character',
  name: '单字句',
  tag: 'ONE CHARACTER',
  description: '在照片上放一个汉字和句号。以画面主色着字，点击照片精确取色，直接拖动或拉伸字句。',
  capabilities: [
    '仅输入一个汉字，自动保留句号',
    '自动提取主色，支持点击图片取色',
    '画布拖动定位，宽高独立拉伸',
  ],
  visibility: 'public',
  order: 5,
  fitPreview: true,
  interactivePreview: true,
  hidePalette: true,
  canExport: settings => Boolean(firstHan(settings.character)),
  thumbnailStyle: { bgColor: '#26353f', textColor: '#f3bb83' },
  hiddenBaseControls: ['padding', 'bgColor', 'textColor', 'textContent', 'fontSize'],
  defaultSettings: { character: '光', characterColor: null, characterPose: defaultPose },
};
