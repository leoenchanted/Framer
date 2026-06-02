import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import Button from '../../components/ui/Button.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import Input from '../../components/ui/Input.jsx';
import RangeSlider from '../../components/ui/RangeSlider.jsx';
import { getReadableTextColor } from '../../utils/colorContrast.js';
import { getPaletteCardLayout } from './paletteCardLayout.js';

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

const titleSizePresets = [
  { value: 72, label: '小' },
  { value: 116, label: '中' },
  { value: 156, label: '大' },
];

const aspectOptions = [
  { value: 'auto', label: '自动' },
  { value: '4:3', label: '4:3' },
  { value: '16:9', label: '16:9' },
  { value: '20:9', label: '20:9' },
  { value: '5:4', label: '5:4' },
];

export default function PaletteCardControls({
  settings,
  extractedColors = [],
  imageDimensions,
  onSettingChange,
}) {
  const paletteColor = settings.paletteColor || extractedColors[0] || '#e3d74f';
  const cardTextColor =
    settings.cardTextColorMode === 'custom'
      ? settings.cardTextColor || '#000000'
      : getReadableTextColor(paletteColor);
  const layout = getPaletteCardLayout({
    imageDimensions,
    aspectPreset: settings.aspectPreset || 'auto',
    photoPosition: settings.photoPosition || 'auto',
  });
  const titleFontSizePx = settings.titleFontSizePx ?? 116;
  const showFrameBorder = settings.showFrameBorder !== false;
  const frameBorderWidth = settings.frameBorderWidth ?? 4;
  const frameBorderColor = settings.frameBorderColor || '#000000';
  const showDivider = settings.showDivider !== false;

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

      <SettingsGroup label={`画幅比例 (Aspect ${layout.actualAspectLabel})`}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {aspectOptions.map((option) => (
            <Button
              key={option.value}
              variant={(settings.aspectPreset || 'auto') === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('aspectPreset', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label={`标题字号 (Title Size ${titleFontSizePx}px)`}>
        <RangeSlider
          value={titleFontSizePx}
          min={24}
          max={220}
          step={1}
          onChange={(v) => onSettingChange('titleFontSizePx', v)}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {titleSizePresets.map((option) => (
            <Button
              key={option.value}
              variant={titleFontSizePx === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('titleFontSizePx', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <Button
            variant={settings.autoFitText !== false ? 'dark' : 'default'}
            className="small"
            onClick={() => onSettingChange('autoFitText', settings.autoFitText === false)}
          >
            自动防溢出
          </Button>
        </div>
      </SettingsGroup>

      <SettingsGroup label="外框 (Frame Border)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          <Button
            variant={showFrameBorder ? 'dark' : 'default'}
            className="small"
            onClick={() => onSettingChange('showFrameBorder', true)}
          >
            显示
          </Button>
          <Button
            variant={!showFrameBorder ? 'dark' : 'default'}
            className="small"
            onClick={() => onSettingChange('showFrameBorder', false)}
          >
            隐藏
          </Button>
        </div>
        <RangeSlider
          value={frameBorderWidth}
          min={0}
          max={24}
          step={1}
          onChange={(v) => onSettingChange('frameBorderWidth', v)}
        />
        <div style={{ marginTop: 12 }}>
          <ColorPicker
            value={frameBorderColor}
            onChange={(v) => onSettingChange('frameBorderColor', v)}
          />
        </div>
      </SettingsGroup>

      <SettingsGroup label="分割线 (Divider)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant={showDivider ? 'dark' : 'default'}
            className="small"
            onClick={() => onSettingChange('showDivider', true)}
          >
            显示
          </Button>
          <Button
            variant={!showDivider ? 'dark' : 'default'}
            className="small"
            onClick={() => onSettingChange('showDivider', false)}
          >
            隐藏
          </Button>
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
