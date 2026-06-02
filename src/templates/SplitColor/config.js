const config = {
  id: 'split-color',
  name: '色彩分离构图',
  tag: 'COLOR SPLIT',
  visibility: 'hidden',
  description: '使用大色块和照片分区构图，适合测试强视觉封面、双色排版和画面主色扩展方向。',
  capabilities: [
    '照片与色块分区',
    '可调分割比例',
    '可自定义色块颜色',
  ],
  thumbnailStyle: {
    bgColor: '#cccccc',
    textColor: '#ffffff',
    borderStyle: 'solid',
  },
  defaultSettings: {
    padding: 60,
    bgColor: '#ffffff',
    textColor: '#ffffff',
    textContent: '',
    fontSize: 'medium',
    fontFamily: 'Space Grotesk',
    splitColor: '#4A90D9',
    splitRatio: 40,
  },
};

export default config;
