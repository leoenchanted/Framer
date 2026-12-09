import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import Button from '../../components/ui/Button.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import RangeSlider from '../../components/ui/RangeSlider.jsx';
import { getSocialCanvasLayout, SOCIAL_ASPECT_PRESETS } from './socialCanvasLayout.js';
import StudioSwatches from '../../components/ui/StudioSwatches.jsx';

const alignments = [
  ['left', 'top', '左上'],
  ['center', 'top', '上方居中'],
  ['right', 'top', '右上'],
  ['left', 'center', '左侧居中'],
  ['center', 'center', '画布中心'],
  ['right', 'center', '右侧居中'],
  ['left', 'bottom', '左下'],
  ['center', 'bottom', '下方居中'],
  ['right', 'bottom', '右下'],
];

export default function SocialCanvasControls({
  settings,
  imageDimensions,
  extractedColors,
  onSettingChange,
}) {
  const layout = getSocialCanvasLayout({
    imageDimensions,
    aspectPreset: settings.aspectPreset || '3:4',
    imageScale: settings.imageScale ?? 100,
    imageAlignX: settings.imageAlignX || 'center',
    imageAlignY: settings.imageAlignY || 'center',
  });
  const imageScale = settings.imageScale ?? 100;
  const imageRadiusPx = settings.imageRadiusPx ?? 0;
  const imageBorderWidthPx = settings.imageBorderWidthPx ?? 0;

  return (
    <>
      <SettingsGroup label="画布比例">
        <div className="insp-grid-3">
          {SOCIAL_ASPECT_PRESETS.map(option => (
            <Button
              key={option.value}
              variant={(settings.aspectPreset || '3:4') === option.value ? 'dark' : 'default'}
              aria-pressed={(settings.aspectPreset || '3:4') === option.value}
              onClick={() => onSettingChange('aspectPreset', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup
        label={
          <>
            <span>画布底色</span>
            <output className="tabular-nums">{settings.canvasColor.toUpperCase()}</output>
          </>
        }
      >
        <StudioSwatches
          label="画布背景色"
          colors={['#FFFFFF', '#F5F4F0', '#141418', ...extractedColors.slice(0, 3)]}
          value={settings.canvasColor || '#ffffff'}
          onChange={value => onSettingChange('canvasColor', value)}
        />
      </SettingsGroup>

      <SettingsGroup label={`图片大小 · ${imageScale}%`}>
        <RangeSlider
          label="图片大小"
          value={imageScale}
          min={40}
          max={100}
          step={1}
          onChange={value => onSettingChange('imageScale', value)}
        />
        <div className="insp-row">
          <span className="insp-label">九宫格对齐</span>
          <div className="align-grid">
            {alignments.map(([x, y, label]) => (
              <button
                type="button"
                key={label}
                aria-label={label}
                title={label}
                className={
                  'align-cell' +
                  (settings.imageAlignX === x && settings.imageAlignY === y ? ' active' : '')
                }
                aria-pressed={settings.imageAlignX === x && settings.imageAlignY === y}
                onClick={() => {
                  onSettingChange('imageAlignX', x);
                  onSettingChange('imageAlignY', y);
                }}
              />
            ))}
          </div>
        </div>
      </SettingsGroup>

      <SettingsGroup label={`图片圆角 · ${imageRadiusPx}px`}>
        <RangeSlider
          label="图片圆角"
          value={imageRadiusPx}
          min={0}
          max={120}
          step={2}
          onChange={value => onSettingChange('imageRadiusPx', value)}
        />
      </SettingsGroup>

      <SettingsGroup label={`内描边 · ${imageBorderWidthPx}px`}>
        <RangeSlider
          label="内描边宽度"
          value={imageBorderWidthPx}
          min={0}
          max={24}
          step={1}
          onChange={value => onSettingChange('imageBorderWidthPx', value)}
        />
        <div className="insp-inline-color">
          <ColorPicker
            label="内描边颜色"
            value={settings.imageBorderColor || '#000000'}
            onChange={value => onSettingChange('imageBorderColor', value)}
          />
        </div>
      </SettingsGroup>

      <div className="insp-row tabular-nums">
        <span>原始导出尺寸</span>
        <strong>
          {layout.baseSize.width} × {layout.baseSize.height}px
        </strong>
      </div>
    </>
  );
}
