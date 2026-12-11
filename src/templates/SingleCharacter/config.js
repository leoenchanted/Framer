import { defaultPose, sentenceText } from './characterLayout.js';

export default {
  id: 'single-character',
  name: '单字句',
  tag: 'ONE CHARACTER',
  description: '在照片上写一个字或短句，自动加上句号。以画面主色着字，支持点取色和拖动拉伸。',
  capabilities: [
    '推荐一个汉字，支持英文和多字输入，自动保留句号',
    '自动提取主色，支持点击图片取色',
    '画布拖动定位，宽高独立拉伸',
  ],
  visibility: 'public',
  order: 5,
  fitPreview: true,
  interactivePreview: true,
  hidePalette: true,
  canExport: settings => Boolean(sentenceText(settings.character)),
  thumbnailStyle: { bgColor: '#26353f', textColor: '#f3bb83' },
  hiddenBaseControls: ['padding', 'bgColor', 'textColor', 'textContent', 'fontSize'],
  defaultSettings: { character: '光', characterColor: null, characterPose: defaultPose },
};
