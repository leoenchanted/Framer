const config = {
  id: 'palette-card',
  name: '主色吸取卡片',
  tag: 'PALETTE CARD',
  thumbnailStyle: {
    bgColor: '#e3d74f',
    textColor: '#000000',
    borderStyle: 'solid',
  },
  defaultSettings: {
    padding: 0,
    bgColor: '#ffffff',
    textColor: '#000000',
    textContent: '',
    fontSize: 'medium',
    fontFamily: 'Bebas Neue',
    cardTitle: 'COLOR FIELD',
    cardSubtitle: 'FRAME.OS PALETTE STUDY',
    cardMeta: '',
    paletteColor: '',
    paletteColorMode: 'auto',
    cardTextColor: '#000000',
    cardTextColorMode: 'auto',
    photoPosition: 'auto',
    fontPreset: 'poster',
  },
  hiddenBaseControls: ['padding', 'bgColor', 'textColor', 'textContent', 'fontSize'],
  colorPaletteSetting: 'paletteColor',
};

export default config;
