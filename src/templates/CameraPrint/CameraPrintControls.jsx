import StudioSwatches from '../../components/ui/StudioSwatches.jsx';
import { useRef, useEffect, useState } from 'react';
import { getImageDimensionsFromUrl } from '../../utils/imageUtils.js';
import { exifFields } from '../../utils/exifReader.js';
import { shells, resolveShell, matchesCameraBrand } from './cameraLayout.js';
import styles from '../../components/print/PrintControls.module.css';

export default function CameraPrintControls({
  photo,
  settings,
  onSettingChange: update,
  onMetadataChange,
}) {
  const [error, setError] = useState('');
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
    },
    []
  );
  const custom = settings.customShell;
  const meta = { ...photo?.exif, ...photo?.edits };
  const selectedShell = resolveShell(settings, meta);
  async function upload(file) {
    if (!file) return;
    const seq = ++run.current;
    let url;
    try {
      const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const png = signature.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10';
      const webp =
        String.fromCharCode(...signature.slice(0, 4)) === 'RIFF' &&
        String.fromCharCode(...signature.slice(8, 12)) === 'WEBP';
      if (!png && !webp) throw new Error();
      url = URL.createObjectURL(file);
      const { width, height } = await getImageDimensionsFromUrl(url);
      if (seq !== run.current) {
        URL.revokeObjectURL(url);
        return;
      }
      update('customShell', {
        id: 'custom',
        name: file.name,
        brand: meta.make || '',
        url,
        ratio: width / height,
        screen: [9, 32, 54, 51],
      });
      update('shellId', 'custom');
      setError('');
    } catch {
      if (url) URL.revokeObjectURL(url);
      if (seq === run.current) setError('机身素材需要可解码的 PNG 或 WebP 图片。');
    }
  }
  function calibrate(i, v) {
    const screen = [...custom.screen];
    const min = i < 2 ? 0 : 1;
    const max = i < 2 ? 99 : 100 - screen[i - 2];
    screen[i] = Math.max(min, Math.min(max, Number(v)));
    screen[2] = Math.min(screen[2], 100 - screen[0]);
    screen[3] = Math.min(screen[3], 100 - screen[1]);
    update('customShell', { ...custom, screen });
  }
  return (
    <div className={styles.controls}>
      <label>
        机身外观
        <select value={settings.shellId} onChange={e => update('shellId', e.target.value)}>
          <option value="auto">按品牌匹配</option>
          {shells.map(s => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
          {custom && <option value="custom">{custom.name}</option>}
        </select>
      </label>
      {settings.shellId === 'auto' && (
        <small>
          {matchesCameraBrand(selectedShell, meta.make)
            ? '已按品牌匹配 · ' + selectedShell.name
            : '默认示意机身 · ' + selectedShell.name + '。可选择机身或导入对应品牌的 PNG。'}
        </small>
      )}
      <label className={styles.file}>
        导入自己的机身 PNG
        <input
          type="file"
          accept="image/png,image/webp"
          onChange={e => {
            upload(e.target.files[0]);
            e.target.value = '';
          }}
        />
      </label>
      {error && <small role="alert">{error}</small>}
      {custom && selectedShell.id === 'custom' && (
        <details open>
          <summary>校准机背屏幕</summary>
          <label>
            匹配品牌
            <input
              value={custom.brand}
              placeholder="例如 Canon"
              onChange={e =>
                update('customShell', { ...custom, brand: e.target.value.trimStart() })
              }
            />
          </label>
          {['水平位置', '垂直位置', '屏幕宽度', '屏幕高度'].map((s, i) => (
            <div key={s} className="inspector-calibration-row">
              <label>
                {s} · {custom.screen[i]}%
                <input
                  aria-label={s}
                  type="range"
                  min={i < 2 ? 0 : 1}
                  max={i < 2 ? 99 : 100 - custom.screen[i - 2]}
                  value={custom.screen[i]}
                  onChange={e => calibrate(i, e.target.value)}
                />
              </label>
              <input
                type="number"
                aria-label={s + '数值'}
                min={i < 2 ? 0 : 1}
                max={i < 2 ? 99 : 100 - custom.screen[i - 2]}
                value={custom.screen[i]}
                onChange={event => calibrate(i, event.target.value)}
              />
            </div>
          ))}
        </details>
      )}
      <fieldset>
        <legend>相纸底色</legend>
        <StudioSwatches
          label="相纸底色"
          colors={['#F4F1EA', '#FFFFFF', '#16161A', '#EAE4D7']}
          value={settings.paperColor}
          onChange={value => update('paperColor', value)}
        />
      </fieldset>
      <fieldset disabled={!photo}>
        <legend>当前照片的拍摄参数</legend>
        <small>
          {photo && Object.values(photo.exif || {}).some(Boolean)
            ? '已读取 EXIF，可逐项修改。'
            : '没有 EXIF 时可手动填写，留空的参数会隐藏。'}
        </small>
        <div className={styles.fields}>
          {exifFields.map(([key, title]) => (
            <label key={key}>
              {title}
              <input
                maxLength={80}
                value={meta[key] || ''}
                placeholder="—"
                onChange={e => onMetadataChange(key, e.target.value)}
              />
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
