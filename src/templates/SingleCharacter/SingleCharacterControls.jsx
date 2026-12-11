import { useId, useRef } from 'react';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import StudioSwatches from '../../components/ui/StudioSwatches.jsx';
import { defaultPose, sentenceColor, stretchRange } from './characterLayout.js';
import styles from './SingleCharacter.module.css';

function CharacterInput({ value, onChange }) {
  const composing = useRef(false);
  const firstFocus = useRef(true);
  const hint = useId();
  return (
    <>
      <div className={styles.characterInput}>
        <input
          className="field-input"
          aria-label="单字句文字"
          aria-describedby={hint}
          defaultValue={value}
          autoComplete="off"
          onFocus={event => {
            if (!firstFocus.current) return;
            firstFocus.current = false;
            event.currentTarget.select();
          }}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={event => {
            composing.current = false;
            onChange(event.currentTarget.value);
          }}
          onChange={event => {
            if (!composing.current) onChange(event.currentTarget.value);
          }}
        />
        <span aria-label="固定句号">。</span>
      </div>
      <p className={styles.hint} id={hint}>
        建议输入一个汉字，也可以写英文单词。
      </p>
    </>
  );
}

export default function SingleCharacterControls({
  settings,
  imageSrc,
  extractedColors,
  onSettingChange,
}) {
  const pose = settings.characterPose;
  const auto = !settings.characterColor;
  const color = sentenceColor(settings, extractedColors);
  return (
    <>
      <SettingsGroup label="单字句">
        <CharacterInput
          value={settings.character}
          onChange={value => onSettingChange('character', value)}
        />
      </SettingsGroup>
      <SettingsGroup label="文字颜色">
        <StudioSwatches
          label="字和句号的颜色"
          colors={extractedColors}
          value={color}
          onChange={value => onSettingChange('characterColor', value)}
        />
        <div className={styles.colorInfo}>
          <output className="tabular-nums">{color.toUpperCase()}</output>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={auto}
            onClick={() => onSettingChange('characterColor', null)}
          >
            {auto ? '自动主色' : '恢复主色'}
          </button>
        </div>
        {imageSrc && <p className={styles.hint}>也可用画布的吸管点击照片取色。</p>}
      </SettingsGroup>
      <SettingsGroup label="字形拉伸">
        {[
          ['width', '宽度'],
          ['height', '高度'],
        ].map(([axis, label]) => (
          <label className={styles.axis} key={axis}>
            <span>
              {label}
              <output className="tabular-nums">{pose[axis]}%</output>
            </span>
            <input
              type="range"
              aria-label={'字形' + label}
              min={stretchRange.min}
              max={stretchRange.max}
              value={pose[axis]}
              onChange={event =>
                onSettingChange('characterPose', previous => ({
                  ...previous,
                  [axis]: Number(event.target.value),
                }))
              }
            />
          </label>
        ))}
        <button
          type="button"
          className="seg-btn"
          onClick={() => onSettingChange('characterPose', defaultPose)}
        >
          复位位置和字形
        </button>
        <p className={styles.hint}>拖字移动。拖边点单独调宽高，拖右下角同时调整。</p>
      </SettingsGroup>
    </>
  );
}
