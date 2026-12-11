export default {
  id: 'camera-print',
  name: '相机手记',
  tag: 'CAMERA NOTES',
  visibility: 'public',
  fitPreview: true,
  demoBatch: true,
  order: 4,
  hidePalette: true,
  description: '把照片嵌进实体机背屏幕，并在下方冲印完整画面与拍摄参数。',
  capabilities: [
    '自动读取品牌、机型、焦距、光圈、快门和 ISO',
    '支持逐张补录和修改拍摄参数',
    '按品牌匹配机背，支持导入 PNG 并校准屏幕位置',
  ],
  thumbnailStyle: { bgColor: '#d4cebf', textColor: '#24231f' },
  hiddenBaseControls: ['padding', 'bgColor', 'textColor', 'textContent', 'fontSize'],
  defaultSettings: { shellId: 'auto', customShell: null, paperColor: '#f2eee3' },
};
