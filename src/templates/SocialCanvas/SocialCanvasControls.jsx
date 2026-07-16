import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import Button from '../../components/ui/Button.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import RangeSlider from '../../components/ui/RangeSlider.jsx';
import { getSocialCanvasLayout, SOCIAL_ASPECT_PRESETS } from './socialCanvasLayout.js';
import styles from './SocialCanvasControls.module.css';

const horizontalOptions = [
  { value: 'left', label: '左' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '右' },
];

const verticalOptions = [
  { value: 'top', label: '上' },
  { value: 'center', label: '居中' },
  { value: 'bottom', label: '下' },
];

export default function SocialCanvasControls({
  settings,
  imageDimensions,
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
      <SettingsGroup label={`画布比例 (Canvas ${layout.actualAspect.label})`}>
        <div className={styles.optionRow}>
          {SOCIAL_ASPECT_PRESETS.map((option) => (
            <Button
              key={option.value}
              variant={(settings.aspectPreset || '3:4') === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('aspectPreset', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label="画布背景 (Canvas Color)">
        <ColorPicker
          value={settings.canvasColor || '#ffffff'}
          onChange={(value) => onSettingChange('canvasColor', value)}
        />
      </SettingsGroup>

      <SettingsGroup label={`图片大小 (Image Size ${imageScale}%)`}>
        <RangeSlider
          value={imageScale}
          min={40}
          max={100}
          step={1}
          onChange={(value) => onSettingChange('imageScale', value)}
        />
      </SettingsGroup>

      <SettingsGroup label="水平位置 (Horizontal)">
        <div className={styles.segmentedRow}>
          {horizontalOptions.map((option) => (
            <Button
              key={option.value}
              variant={(settings.imageAlignX || 'center') === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('imageAlignX', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label="垂直位置 (Vertical)">
        <div className={styles.segmentedRow}>
          {verticalOptions.map((option) => (
            <Button
              key={option.value}
              variant={(settings.imageAlignY || 'center') === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => onSettingChange('imageAlignY', option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label={`图片圆角 (Radius ${imageRadiusPx}px)`}>
        <RangeSlider
          value={imageRadiusPx}
          min={0}
          max={120}
          step={2}
          onChange={(value) => onSettingChange('imageRadiusPx', value)}
        />
      </SettingsGroup>

      <SettingsGroup label={`图片边框 (Border ${imageBorderWidthPx}px)`}>
        <RangeSlider
          value={imageBorderWidthPx}
          min={0}
          max={24}
          step={1}
          onChange={(value) => onSettingChange('imageBorderWidthPx', value)}
        />
        <div className={styles.colorControl}>
          <ColorPicker
            value={settings.imageBorderColor || '#000000'}
            onChange={(value) => onSettingChange('imageBorderColor', value)}
          />
        </div>
      </SettingsGroup>

      <div className={styles.outputSummary}>
        <span>ORIGINAL EXPORT</span>
        <strong>{layout.baseSize.width} × {layout.baseSize.height}px</strong>
      </div>
    </>
  );
}
