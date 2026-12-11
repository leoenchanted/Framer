import { useRef, useState } from 'react';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import StudioSwatches from '../../components/ui/StudioSwatches.jsx';
import { defaultPose, firstHan, sentenceColor, stretchRange } from './characterLayout.js';
import styles from './SingleCharacter.module.css';

function CharacterInput({ glyph, onChange }) {
  const composing = useRef(false);
  const [draft, setDraft] = useState(null);
  const invalid = (draft ?? glyph) === '' && !composing.current;
  return (
    <>
      <div className={styles.characterInput}>
        <input
          className="field-input"
          aria-label="输入一个汉字"
          aria-invalid={invalid}
          value={draft ?? glyph}
          autoComplete="off"
          onFocus={event => event.currentTarget.select()}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={event => {
            composing.current = false;
            setDraft(null);
            const text = event.currentTarget.value;
            // IMEs may append their result to the old glyph when there is no selection.
            onChange(
              firstHan(
                glyph && text.startsWith(glyph) && text !== glyph ? text.slice(glyph.length) : text
              )
            );
          }}
          onChange={event => {
            const text = event.currentTarget.value;
            if (composing.current || event.nativeEvent.isComposing) setDraft(text);
            else onChange(firstHan(text));
          }}
        />
        <span aria-label="固定句号">。</span>
      </div>
      {invalid && <p className={styles.hint}>输入一个汉字后即可导出。</p>}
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
          glyph={settings.character}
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
