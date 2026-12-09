import styles from '../../components/print/PrintControls.module.css';

export default function FilmRollControls({ settings, onSettingChange: update }) {
  const options = (key, title, values) => (
    <fieldset>
      <legend>{title}</legend>
      <div className={styles.choices}>
        {values.map(([v, label]) => (
          <button
            key={v}
            aria-pressed={settings[key] === v}
            onClick={() => {
              update(key, v);
              update('sliceIndex', 0);
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
  return (
    <div className={styles.controls}>
      {options('filmFormat', '胶片规格', [
        ['135', '135 · 35mm'],
        ['120', '120 · 6×6'],
      ])}
      {options('layout', '拼接方式', [
        ['strip', '整卷长条'],
        ['grid', '网格长图'],
        ['slices', '连续切片'],
      ])}
      {settings.layout === 'slices' &&
        options(
          'sliceRatio',
          '切片比例',
          ['16:9', '4:3', '3:2', '1:1', '3:4', '9:16'].map(value => [value, value])
        )}
      <div className={styles.fields}>
        <label>
          胶卷桶文字
          <input
            maxLength={80}
            value={settings.canisterLabel}
            onChange={e => update('canisterLabel', e.target.value)}
          />
        </label>
        <label>
          边缘文字
          <input
            maxLength={80}
            value={settings.edgeText}
            onChange={e => update('edgeText', e.target.value)}
          />
        </label>
        <label>
          起始帧号
          <input
            type="number"
            min="1"
            max="9999"
            value={settings.startNumber}
            onChange={e =>
              update('startNumber', Math.max(1, Math.min(9999, Number(e.target.value))))
            }
          />
        </label>
      </div>
    </div>
  );
}
