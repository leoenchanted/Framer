const config = {
  id: 'device-frame',
  name: '机型边框外壳',
  tag: 'DEVICE MOCKUP',
  visibility: 'hidden',
  description: '把照片放入手机或笔记本设备外壳，用于产品截图、影像设备感包装和社媒展示测试。',
  capabilities: [
    '手机/笔记本设备外壳',
    '可调设备颜色',
    '适合后续精修成 mockup 类模板',
  ],
  thumbnailStyle: {
    bgColor: '#333333',
    textColor: '#ffffff',
    borderStyle: 'solid',
  },
  defaultSettings: {
    padding: 40,
    bgColor: '#f4f4f4',
    textColor: '#ffffff',
    textContent: '',
    fontSize: 'small',
    fontFamily: 'Space Grotesk',
    deviceType: 'phone',
    deviceColor: '#333333',
  },
};

export default config;
