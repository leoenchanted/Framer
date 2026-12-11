const cards = [
  // Public
  {
    id: 'palette-card',
    category: 'color',
    accentRGB: [0.72, 0.36, 0.24],
    tags: ['主色提取', '艺术字体', '自由裁切'],
    desc: '半图半色卡的画廊级构图，自动提取画面主色并匹配高对比度排版文字。',
  },
  {
    id: 'social-canvas',
    category: 'social',
    accentRGB: [0.22, 0.42, 0.68],
    tags: ['完整原图', '九宫格对齐', '多比例'],
    desc: '保留照片完整构图不裁切，适配小红书、Instagram 等主流社媒画幅。',
  },
  {
    id: 'swipe-collage',
    category: 'collage',
    accentRGB: [0.24, 0.48, 0.54],
    tags: ['2-20 屏', '自由图层', 'ZIP 导出'],
    desc: '横向连续 2–20 屏无缝拼贴画布，支持自由拖拽、缩放、旋转与文字排版。',
  },
  {
    id: 'film-roll',
    category: 'film',
    accentRGB: [0.76, 0.52, 0.18],
    tags: ['135 / 120', '透明 PNG', '连续切片'],
    desc: '还原 135 齿孔与 120 方形中画幅胶片质感，支持长条、网格与连续切片。',
  },
  {
    id: 'camera-print',
    category: 'camera',
    accentRGB: [0.58, 0.5, 0.4],
    tags: ['机背嵌图', 'EXIF 解析', '自定义机背'],
    desc: '实体相机机背屏幕嵌图与下方冲印相纸结合，自动读取并呈现拍摄参数。',
  },
  {
    id: 'single-character',
    category: 'type',
    accentRGB: [0.78, 0.49, 0.37],
    tags: ['单字短句', '图片吸色', '自由拉伸'],
    desc: '一个字，一个句号。用照片的颜色写一句话，直接拖动位置和字形。',
  },
  // Lab (#/hide)
  {
    id: 'classic-white',
    category: 'social',
    accentRGB: [0.45, 0.48, 0.54],
    tags: ['实验区', '极简留白'],
    desc: '美术馆装裱级纯白留白画框，底部以等宽字体呈现拍摄参数。',
  },
  {
    id: 'cyber-dark',
    category: 'camera',
    accentRGB: [0.8, 0.24, 0.14],
    tags: ['实验区', '暗房黑底'],
    desc: '深邃黑曜石底板搭配微距刻度线与光学朱红焦段标注。',
  },
  {
    id: 'device-frame',
    category: 'social',
    accentRGB: [0.3, 0.42, 0.72],
    tags: ['实验区', '金属边框'],
    desc: '极简钛金属质感取景框外壳，突出影像纵深与立体投影。',
  },
  {
    id: 'split-color',
    category: 'color',
    accentRGB: [0.3, 0.54, 0.46],
    tags: ['实验区', '五色色带'],
    desc: '将画面提取的 5 组主色以精确色谱色带排列于照片下方。',
  },
  {
    id: 'street-leica',
    category: 'camera',
    accentRGB: [0.68, 0.18, 0.16],
    tags: ['实验区', '红点标识'],
    desc: '紧凑的纪实街拍底部信息条，突出品牌红点与核心曝光铁三角。',
  },
  {
    id: 'vintage-film',
    category: 'film',
    accentRGB: [0.68, 0.46, 0.24],
    tags: ['实验区', '日期印记'],
    desc: '模拟老式暗房暖调相纸与经典橙红数码日期戳。',
  },
];

export const cardDetails = new Map(cards.map(card => [card.id, card]));
