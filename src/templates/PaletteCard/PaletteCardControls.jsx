import { useRef, useState } from 'react';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import Button from '../../components/ui/Button.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import Input from '../../components/ui/Input.jsx';
import RangeSlider from '../../components/ui/RangeSlider.jsx';
import { getReadableTextColor } from '../../utils/colorContrast.js';
import { getPaletteCardLayout } from './paletteCardLayout.js';
import styles from './PaletteCardControls.module.css';

const fontOptions = [
  { value: 'poster', label: '海报' },
  { value: 'editorial', label: '杂志' },
  { value: 'brutal', label: '硬核' },
  { value: 'serifCn', label: '宋体' },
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

function getFlowMode(photoPosition = 'auto') {
  return photoPosition === 'top' || photoPosition === 'bottom' ? 'vertical' : 'horizontal';
}

function getFlowPosition(mode, reversed) {
  if (mode === 'vertical') return reversed ? 'bottom' : 'top';
  return reversed ? 'right' : 'left';
}

function isFlowReversed(photoPosition = 'auto') {
  return photoPosition === 'right' || photoPosition === 'bottom';
}

function clampPercent(value) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

function getPhotoPaneRatio(layout) {
  return layout.isVerticalLayout ? layout.actualRatio * 2 : layout.actualRatio / 2;
}

function getCropStageStyle({ imageSrc, imageDimensions, paneRatio, cropX, cropY, cropZoom }) {
  if (!imageSrc) {
    return {
      '--crop-pane-ratio': paneRatio,
      aspectRatio: `${paneRatio}`,
    };
  }

  if (!imageDimensions?.width || !imageDimensions?.height) {
    return {
      '--crop-pane-ratio': paneRatio,
      aspectRatio: `${paneRatio}`,
      backgroundImage: `url("${imageSrc}")`,
      backgroundPosition: 'center center',
      backgroundSize: 'cover',
    };
  }

  const imageRatio = imageDimensions.width / imageDimensions.height;
  const zoom = Math.max(1, Number(cropZoom) || 1);
  const backgroundSize =
    imageRatio > paneRatio
      ? `auto ${Math.round(zoom * 10000) / 100}%`
      : `${Math.round(zoom * 10000) / 100}% auto`;

  return {
    '--crop-pane-ratio': paneRatio,
    aspectRatio: `${paneRatio}`,
    backgroundImage: `url("${imageSrc}")`,
    backgroundPosition: `${cropX}% ${cropY}%`,
    backgroundSize,
  };
}

function getDraggedImagePosition({ event, rect, dragState }) {
  const imageMoveX = ((event.clientX - dragState.startX) / rect.width) * 100;
  const imageMoveY = ((event.clientY - dragState.startY) / rect.height) * 100;

  return {
    cropX: clampPercent(dragState.cropX - imageMoveX),
    cropY: clampPercent(dragState.cropY - imageMoveY),
  };
}

function CropSelector({
  imageSrc,
  imageDimensions,
  layout,
  cropX,
  cropY,
  cropZoom,
  onCropChange,
  onReset,
}) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const paneRatio = getPhotoPaneRatio(layout);

  function updateFromPointer(event, dragState) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect?.width || !rect?.height) return;

    onCropChange(getDraggedImagePosition({ event, rect, dragState }));
  }

  function handlePointerDown(event) {
    event.preventDefault();
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      cropX,
      cropY,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
    if (!dragRef.current) return;
    updateFromPointer(event, dragRef.current);
  }

  function handlePointerUp(event) {
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  return (
    <>
      <div
        ref={stageRef}
        className={styles.cropStage}
        style={getCropStageStyle({
          imageSrc,
          imageDimensions,
          paneRatio,
          cropX,
          cropY,
          cropZoom,
        })}
        role="slider"
        aria-label="照片裁切取景区域"
        aria-valuetext={`${cropX} ${cropY}`}
        tabIndex={0}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className={styles.cropGrid} />
        <div className={styles.cropFocus} />
      </div>
      <p className={styles.cropHint}>在取景框里拖动照片位置；下方缩放控制裁切范围。</p>
      <div className={styles.cropLabel}>ZOOM</div>
      <RangeSlider
        value={cropZoom}
        min={1}
        max={3}
        step={0.01}
        onChange={(v) => onCropChange({ cropZoom: v })}
      />
      <div className={styles.cropActions}>
        <Button
          variant="default"
          className="small"
          onClick={onReset}
        >
          居中
        </Button>
      </div>
    </>
  );
}

export default function PaletteCardControls({
  settings,
  imageSrc,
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
    showFrameBorder: settings.showFrameBorder !== false,
    frameBorderWidth: settings.frameBorderWidth ?? 4,
    showDivider: settings.showDivider !== false,
  });
  const titleFontSizePx = settings.titleFontSizePx ?? 116;
  const showFrameBorder = settings.showFrameBorder !== false;
  const frameBorderWidth = settings.frameBorderWidth ?? 4;
  const frameBorderColor = settings.frameBorderColor || '#000000';
  const showDivider = settings.showDivider !== false;
  const isAutoAspect = (settings.aspectPreset || 'auto') === 'auto';
  const flowMode = getFlowMode(settings.photoPosition || 'auto');
  const flowReversed = isFlowReversed(settings.photoPosition || 'auto');
  const cropX = settings.cropX ?? 50;
  const cropY = settings.cropY ?? 50;
  const cropZoom = settings.cropZoom ?? 1;
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [cropDraft, setCropDraft] = useState({
    aspectPreset: isAutoAspect ? '4:3' : settings.aspectPreset || '4:3',
    cropX,
    cropY,
    cropZoom,
  });

  const draftLayout = getPaletteCardLayout({
    imageDimensions,
    aspectPreset: cropDraft.aspectPreset,
    photoPosition: settings.photoPosition || 'auto',
    showFrameBorder: settings.showFrameBorder !== false,
    frameBorderWidth: settings.frameBorderWidth ?? 4,
    showDivider: settings.showDivider !== false,
  });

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

  function openCropDialog(nextAspect = isAutoAspect ? '4:3' : settings.aspectPreset || '4:3') {
    setCropDraft({
      aspectPreset: nextAspect,
      cropX: nextAspect === settings.aspectPreset ? cropX : 50,
      cropY: nextAspect === settings.aspectPreset ? cropY : 50,
      cropZoom: nextAspect === settings.aspectPreset ? cropZoom : 1,
    });
    setCropDialogOpen(true);
  }

  function setAspectPreset(value) {
    if (value === 'auto') {
      onSettingChange('aspectPreset', 'auto');
      return;
    }

    openCropDialog(value);
  }

  function updateCropDraft(nextValues) {
    setCropDraft((current) => ({ ...current, ...nextValues }));
  }

  function resetCropDraft() {
    setCropDraft((current) => ({
      ...current,
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
    }));
  }

  function confirmCrop() {
    onSettingChange('aspectPreset', cropDraft.aspectPreset);
    onSettingChange('cropX', cropDraft.cropX);
    onSettingChange('cropY', cropDraft.cropY);
    onSettingChange('cropZoom', cropDraft.cropZoom);
    setCropDialogOpen(false);
  }

  function updateFlowMode(mode) {
    onSettingChange('photoPosition', getFlowPosition(mode, false));
  }

  function toggleFlowReverse() {
    onSettingChange('photoPosition', getFlowPosition(flowMode, !flowReversed));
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

      <SettingsGroup label="中间文字 (Center Text)">
        <Input
          value={settings.cardTitle || ''}
          onChange={(v) => onSettingChange('cardTitle', v)}
          placeholder="留空不显示文字"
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
              onClick={() => setAspectPreset(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup label="照片 / 色卡方向 (Layout)">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant={flowMode === 'horizontal' ? 'dark' : 'default'}
            className="small"
            onClick={() => updateFlowMode('horizontal')}
          >
            左右
          </Button>
          <Button
            variant={flowMode === 'vertical' ? 'dark' : 'default'}
            className="small"
            onClick={() => updateFlowMode('vertical')}
          >
            上下
          </Button>
          <Button
            variant={flowReversed ? 'dark' : 'default'}
            className="small"
            onClick={toggleFlowReverse}
          >
            反转
          </Button>
        </div>
      </SettingsGroup>

      {!isAutoAspect && (
        <SettingsGroup label="照片裁切 (Crop Area)">
          <div className={styles.cropSummary}>
            <span>{layout.actualAspectLabel}</span>
            <span>X {cropX} / Y {cropY} / Z {Number(cropZoom).toFixed(2)}</span>
          </div>
          <Button
            variant="default"
            onClick={() => openCropDialog(settings.aspectPreset || '4:3')}
          >
            打开裁切窗口
          </Button>
        </SettingsGroup>
      )}

      <Dialog
        open={cropDialogOpen}
        onClose={() => setCropDialogOpen(false)}
        className={styles.cropDialog}
      >
        <div className={styles.cropDialogHeader}>
          <div>
            <p className={styles.cropEyebrow}>CROP FRAME</p>
            <h2>照片裁切</h2>
          </div>
          <button
            className={styles.cropClose}
            type="button"
            onClick={() => setCropDialogOpen(false)}
            aria-label="关闭裁切窗口"
          >
            ×
          </button>
        </div>

        <div className={styles.cropRatioRow}>
          {aspectOptions.filter((option) => option.value !== 'auto').map((option) => (
            <Button
              key={option.value}
              variant={cropDraft.aspectPreset === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => updateCropDraft({
                aspectPreset: option.value,
                cropX: 50,
                cropY: 50,
                cropZoom: 1,
              })}
            >
              {option.label}
            </Button>
          ))}
        </div>

        <CropSelector
          imageSrc={imageSrc}
          imageDimensions={imageDimensions}
          layout={draftLayout}
          cropX={cropDraft.cropX}
          cropY={cropDraft.cropY}
          cropZoom={cropDraft.cropZoom}
          onCropChange={updateCropDraft}
          onReset={resetCropDraft}
        />

        <div className={styles.cropDialogActions}>
          <Button
            variant="default"
            onClick={() => setCropDialogOpen(false)}
          >
            取消
          </Button>
          <Button
            variant="dark"
            onClick={confirmCrop}
          >
            应用裁切
          </Button>
        </div>
      </Dialog>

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

    </>
  );
}
