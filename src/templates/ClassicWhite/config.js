const config = {
  id: 'classic-white',
  name: '经典纯白画廊',
  tag: 'CLASSIC',
  visibility: 'hidden',
  description: '以干净白边和基础文字信息呈现照片，适合后续精修成极简画廊/展览标签类模板。',
  capabilities: [
    '白色画布边框',
    '基础文字信息',
    '适合测试边距、排版和经典摄影输出',
  ],
  thumbnailStyle: {
    bgColor: '#ffffff',
    textColor: '#000000',
    borderStyle: 'solid',
  },
  defaultSettings: {
    padding: 120,
    bgColor: '#ffffff',
    textColor: '#000000',
    textContent: '',
    fontSize: 'medium',
    fontFamily: 'Space Grotesk',
  },
};

export default config;
