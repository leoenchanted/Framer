import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import Button from '../../components/ui/Button.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import Input from '../../components/ui/Input.jsx';
import { getReadableTextColor } from '../../utils/colorContrast.js';

const fontOptions = [
  { value: 'poster', label: '海报' },
  { value: 'editorial', label: '杂志' },
  { value: 'brutal', label: '硬核' },
  { value: 'serifCn', label: '宋体' },
];

const positionOptions = [
  { value: 'auto', label: '自动' },
  { value: 'left', label: '图左' },
  { value: 'right', label: '图右' },
  { value: 'top', label: '图上' },
  { value: 'bottom', label: '图下' },
];

const titleSizeOptions = [
  { value: 'small', label: '小' },
  { value: 'medium', label: '中' },
  { value: 'large', label: '大' },
];

export default function PaletteCardControls({
  settings,
  extractedColors = [],
  onSettingChange,
}) {
  const paletteColor = settings.paletteColor || extractedColors[0] || '#e3d74f';
  const cardTextColor =
    settings.cardTextColorMode === 'custom'
      ? settings.cardTextColor || '#000000'
      : getReadableTextColor(paletteColor);

  function updatePaletteColor(color) {
    onSettingChange('paletteColor', color);
    onSettingChange('paletteColorMode', 'custom');

    if (settings.cardTextColorMode !== 'custom') {
      onSettingChange('cardTextColor', getReadableTextColor(color));
    }
  }

  function updateCardTextColor(color) {
    onSettingChange('cardTextColor', color);
    onSettingChange('cardTextColorMode', 'custom');
  }

  function resetAutoTextColor() {
    onSettingChange('cardTextColorMode', 'auto');
    onSettingChange('cardTextColor', getReadableTextColor(paletteColor));
  }

  return (
    <>
      <SettingsGroup label="色卡主色 (Palette Color)">
        <ColorPicker
          value={paletteColor}
          onChange={updatePaletteColor}
        />
      </SettingsGroup>

      <SettingsGroup label="色卡文字颜色 (Card Text)">
        <ColorPicker
          value={cardTextColor}
          onChange={updateCardTextColor}
        />
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <Button
            variant={(settings.cardTextColorMode || 'auto') === 'auto' ? 'dark' : 'default'}
            className="small"
            onClick={resetAutoTextColor}
          >
            自动对比
          </Button>
        </div>
      </SettingsGroup>

      <SettingsGroup label="色卡标题 (Card Title)">
        <Input
          value={settings.cardTitle || ''}
          onChange={(v) => onSettingChange('cardTitle', v)}
          placeholder="COLOR FIELD"
        />
      </SettingsGroup>

      <SettingsGroup label="色卡副标题 (Card Subtitle)">
        <Input
          value={settings.cardSubtitle || ''}
          onChange={(v) => onSettingChange('cardSubtitle', v)}
          placeholder="FRAME.OS PALETTE STUDY"
        />
      </SettingsGroup>

      <SettingsGroup label="色卡备注 (Card Meta)">
        <Input
          value={settings.cardMeta || ''}
          onChange={(v) => onSettingChange('cardMeta', v)}
          placeholder="留空时使用 EXIF / 文本内容"
        />
      </SettingsGroup>

      <SettingsGroup label="艺术字体 (Display Font)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {fontOptions.map((option) => (
            <Button
              key={option.value}
              variant={settings.fontPreset === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('fontPreset', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label="标题尺寸 (Title Size)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {titleSizeOptions.map((option) => (
            <Button
              key={option.value}
              variant={(settings.fontSize || 'medium') === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('fontSize', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label="照片位置 (Photo Position)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {positionOptions.map((option) => (
            <Button
              key={option.value}
              variant={(settings.photoPosition || 'auto') === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('photoPosition', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>
    </>
  );
}
