import { Suspense, useState } from 'react';
import { useEditor } from '../../../context/EditorContext.jsx';
import UploadButton from './UploadButton.jsx';
import SettingsGroup from './SettingsGroup.jsx';
import ColorPalette from './ColorPalette.jsx';
import ExportButton from './ExportButton.jsx';
import ExportDialog from './ExportDialog.jsx';
import Button from '../../../components/ui/Button.jsx';
import ColorPicker from '../../../components/ui/ColorPicker.jsx';
import Input from '../../../components/ui/Input.jsx';
import RangeSlider from '../../../components/ui/RangeSlider.jsx';
import { getReadableTextColor } from '../../../utils/colorContrast.js';
import styles from './ControlPanel.module.css';

export default function ControlPanel({ template }) {
  const { state, dispatch } = useEditor();
  const { settings, extractedColors, imageBlobUrl, imageDimensions } = state;
  const [showExport, setShowExport] = useState(false);

  const { Controls: TemplateControls } = template;
  const hiddenBaseControls = new Set(template.hiddenBaseControls || []);
  const colorPaletteSetting = template.colorPaletteSetting || 'bgColor';

  function isBaseControlVisible(key) {
    return !hiddenBaseControls.has(key);
  }

  function update(key, value) {
    dispatch({ type: 'UPDATE_SETTING', payload: { key, value } });
  }

  function handlePaletteSelect(color) {
    update(colorPaletteSetting, color);

    if (colorPaletteSetting === 'paletteColor') {
      update('paletteColorMode', 'custom');
      if (settings.cardTextColorMode !== 'custom') {
        update('cardTextColor', getReadableTextColor(color));
      }
    }
  }

  function handleReset() {
    dispatch({ type: 'RESET_IMAGE' });
  }

  return (
    <aside className={styles.panel} data-inspector-scroll>
      <div className={styles.header}>
        <strong>参数</strong>
        <span className={styles.badge}>{template.name}</span>
      </div>

      <div className={styles.assetSection}>
        <UploadButton />

        {imageBlobUrl && (
          <button className={styles.resetBtn} onClick={handleReset}>
            清除当前照片
          </button>
        )}
      </div>

      {isBaseControlVisible('padding') && (
        <SettingsGroup label="基础边框宽度 (Base Padding)">
          <RangeSlider
            value={settings.padding ?? 120}
            min={20}
            max={400}
            step={10}
            onChange={(v) => update('padding', v)}
          />
        </SettingsGroup>
      )}

      {isBaseControlVisible('bgColor') && (
        <SettingsGroup label="画布底色 (Border Color)">
          <ColorPicker
            value={settings.bgColor || '#ffffff'}
            onChange={(v) => update('bgColor', v)}
          />
        </SettingsGroup>
      )}

      {isBaseControlVisible('textColor') && (
        <SettingsGroup label="文本颜色 (Text Color)">
          <ColorPicker
            value={settings.textColor || '#000000'}
            onChange={(v) => update('textColor', v)}
          />
        </SettingsGroup>
      )}

      {isBaseControlVisible('textContent') && (
        <SettingsGroup label="文本内容 (Text Metadata)">
          <Input
            value={settings.textContent || ''}
            onChange={(v) => update('textContent', v)}
            placeholder="输入自定义文字..."
          />
        </SettingsGroup>
      )}

      {isBaseControlVisible('fontSize') && (
        <SettingsGroup label="字体大小 (Font Size)">
          <div className={styles.fontSizeRow}>
            {['small', 'medium', 'large'].map((size) => (
              <Button
                key={size}
                variant={settings.fontSize === size ? 'dark' : 'default'}
                className={styles.sizeBtn}
                onClick={() => update('fontSize', size)}
              >
                {size === 'small' ? '小' : size === 'medium' ? '中' : '大'}
              </Button>
            ))}
          </div>
        </SettingsGroup>
      )}

      <Suspense fallback={null}>
        <TemplateControls
          settings={settings}
          imageSrc={imageBlobUrl}
          extractedColors={extractedColors}
          imageDimensions={imageDimensions}
          onSettingChange={update}
        />
      </Suspense>

      {extractedColors.length > 0 && (
        <SettingsGroup label="智能提取画面主色 (Smart Palette)">
          <ColorPalette
            colors={extractedColors}
            onSelect={handlePaletteSelect}
          />
        </SettingsGroup>
      )}

      <ExportButton onClick={() => setShowExport(true)} disabled={!imageBlobUrl} />

      <ExportDialog
        open={showExport}
        onClose={() => setShowExport(false)}
      />
    </aside>
  );
}
