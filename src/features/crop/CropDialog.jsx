import { useEffect, useRef, useState } from 'react';
import Dialog from '../../components/ui/Dialog.jsx';
import Button from '../../components/ui/Button.jsx';
import RangeSlider from '../../components/ui/RangeSlider.jsx';
import styles from './CropDialog.module.css';

const DEFAULT_CROP = {
  aspectPreset: '4:3',
  cropX: 50,
  cropY: 50,
  cropZoom: 1,
  layoutDirection: 'horizontal',
};

function clampPercent(value) {
  return Math.min(100, Math.max(0, Math.round(value)));
}

function normalizeCropValue(value = {}) {
  return {
    ...DEFAULT_CROP,
    ...value,
    cropX: value.cropX ?? DEFAULT_CROP.cropX,
    cropY: value.cropY ?? DEFAULT_CROP.cropY,
    cropZoom: value.cropZoom ?? DEFAULT_CROP.cropZoom,
    layoutDirection: value.layoutDirection || DEFAULT_CROP.layoutDirection,
  };
}

function getCropStageStyle({ imageSrc, imageDimensions, paneRatio, cropX, cropY, cropZoom }) {
  const ratio = paneRatio || 4 / 3;

  if (!imageSrc) {
    return {
      '--crop-pane-ratio': ratio,
      aspectRatio: `${ratio}`,
    };
  }

  if (!imageDimensions?.width || !imageDimensions?.height) {
    return {
      '--crop-pane-ratio': ratio,
      aspectRatio: `${ratio}`,
      backgroundImage: `url("${imageSrc}")`,
      backgroundPosition: 'center center',
      backgroundSize: 'cover',
    };
  }

  const imageRatio = imageDimensions.width / imageDimensions.height;
  const zoom = Math.max(1, Number(cropZoom) || 1);
  const backgroundSize =
    imageRatio > ratio
      ? `auto ${Math.round(zoom * 10000) / 100}%`
      : `${Math.round(zoom * 10000) / 100}% auto`;

  return {
    '--crop-pane-ratio': ratio,
    aspectRatio: `${ratio}`,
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

function CropStage({
  imageSrc,
  imageDimensions,
  paneRatio,
  cropX,
  cropY,
  cropZoom,
  onCropChange,
}) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);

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
  );
}

export default function CropDialog({
  open,
  onClose,
  onApply,
  imageSrc,
  imageDimensions,
  aspectOptions = [],
  value,
  getPaneRatio,
  showLayoutDirection = true,
}) {
  const [draft, setDraft] = useState(() => normalizeCropValue(value));
  const cropOptions = aspectOptions.filter((option) => option.value !== 'auto');
  const paneRatio = getPaneRatio ? getPaneRatio(draft) : 4 / 3;

  useEffect(() => {
    if (open) setDraft(normalizeCropValue(value));
  }, [open, value]);

  function updateDraft(nextValues) {
    setDraft((current) => ({ ...current, ...nextValues }));
  }

  function resetCrop() {
    updateDraft({
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
    });
  }

  function pickAspect(aspectPreset) {
    updateDraft({
      aspectPreset,
      cropX: 50,
      cropY: 50,
      cropZoom: 1,
    });
  }

  function applyCrop() {
    onApply({
      aspectPreset: draft.aspectPreset,
      cropX: draft.cropX,
      cropY: draft.cropY,
      cropZoom: draft.cropZoom,
      layoutDirection: draft.layoutDirection,
    });
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      label="照片裁切"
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
          onClick={onClose}
          aria-label="关闭裁切窗口"
        >
          ×
        </button>
      </div>

      <div className={styles.toolbarGroup}>
        <div className={styles.cropLabel}>比例</div>
        <div className={styles.cropButtonRow}>
          {cropOptions.map((option) => (
            <Button
              key={option.value}
              variant={draft.aspectPreset === option.value ? 'dark' : 'default'}
              className="small"
              onClick={() => pickAspect(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {showLayoutDirection && (
        <div className={styles.toolbarGroup}>
          <div className={styles.cropLabel}>布局</div>
          <div className={styles.cropButtonRow}>
            <Button
              variant={draft.layoutDirection === 'horizontal' ? 'dark' : 'default'}
              className="small"
              onClick={() => updateDraft({ layoutDirection: 'horizontal' })}
            >
              左右
            </Button>
            <Button
              variant={draft.layoutDirection === 'vertical' ? 'dark' : 'default'}
              className="small"
              onClick={() => updateDraft({ layoutDirection: 'vertical' })}
            >
              上下
            </Button>
          </div>
        </div>
      )}

      <CropStage
        imageSrc={imageSrc}
        imageDimensions={imageDimensions}
        paneRatio={paneRatio}
        cropX={draft.cropX}
        cropY={draft.cropY}
        cropZoom={draft.cropZoom}
        onCropChange={updateDraft}
      />

      <p className={styles.cropHint}>在取景框里拖动照片位置；下方缩放控制裁切范围。</p>
      <div className={styles.cropLabel}>ZOOM</div>
      <RangeSlider
        value={draft.cropZoom}
        min={1}
        max={3}
        step={0.01}
        onChange={(v) => updateDraft({ cropZoom: v })}
      />
      <div className={styles.cropActions}>
        <Button
          variant="default"
          className="small"
          onClick={resetCrop}
        >
          居中
        </Button>
      </div>

      <div className={styles.cropDialogActions}>
        <Button
          variant="default"
          onClick={onClose}
        >
          取消
        </Button>
        <Button
          variant="dark"
          onClick={applyCrop}
        >
          应用裁切
        </Button>
      </div>
    </Dialog>
  );
}
