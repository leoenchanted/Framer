import StudioSwatches from '../../components/ui/StudioSwatches.jsx';
import { useSwipeEditor } from './useSwipeEditor.js';
import SwipeInspector from './SwipeInspector.jsx';
import { spreadMetrics, maxScreens, minScreens, screenPresets } from './swipeLayout.js';
import base from '../../components/print/PrintControls.module.css';
import styles from './SwipeCollageControls.module.css';

export default function SwipeCollageControls({
  photo,
  photos,
  settings,
  extractedColors,
  onSettingChange: update,
}) {
  const { resetLayout } = useSwipeEditor();
  const { preset, width, height, count } = spreadMetrics(photos, settings);
  const page = Math.min(count - 1, settings.currentPage);
  function changeCount(value) {
    update('screenCount', value);
    if (page >= value) update('currentPage', value - 1);
  }
  return (
    <div className={base.controls}>
      <SwipeInspector photo={photo} />
      <fieldset>
        <legend>分屏数量</legend>
        <div className={styles.count}>
          <button
            aria-label="减少一屏"
            disabled={count <= minScreens}
            onClick={() => changeCount(count - 1)}
          >
            −
          </button>
          <select
            aria-label="分屏数量"
            value={count}
            onChange={e => changeCount(Number(e.target.value))}
          >
            {Array.from({ length: maxScreens - minScreens + 1 }, (_, i) => i + minScreens).map(
              n => (
                <option key={n} value={n}>
                  {n} 屏
                </option>
              )
            )}
          </select>
          <button
            aria-label="增加一屏"
            disabled={count >= maxScreens}
            onClick={() => changeCount(count + 1)}
          >
            ＋
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>单屏比例</legend>
        <div className={base.choices}>
          {['auto', ...screenPresets.map(p => p.label)].map(aspect => (
            <button
              key={aspect}
              aria-pressed={settings.screenAspect === aspect}
              onClick={() => update('screenAspect', aspect)}
            >
              {aspect === 'auto' ? '自动' : aspect}
            </button>
          ))}
        </div>
        <p className={styles.spec}>
          {settings.screenAspect === 'auto' ? '自动匹配 ' + preset.label + ' · ' : ''}单屏{' '}
          {preset.width} × {height} px
          <br />
          整幅 {width} × {height} px
        </p>
      </fieldset>
      <fieldset>
        <legend>照片排版</legend>
        <div className={base.choices}>
          {[
            ['continuous', '连续满版'],
            ['collage', '留白拼贴'],
          ].map(([key, title]) => (
            <button
              key={key}
              aria-pressed={settings.arrangement === key}
              onClick={() => update('arrangement', key)}
            >
              {title}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>画布底色</legend>
        <StudioSwatches
          label="画布底色"
          colors={['#FFFFFF', '#F5F4F0', '#141418', ...extractedColors.slice(0, 3)]}
          value={settings.canvasColor}
          onChange={value => update('canvasColor', value)}
        />
      </fieldset>
      <fieldset>
        <legend>图层管理</legend>
        <button type="button" className="seg-btn" onClick={resetLayout}>
          重置布局
        </button>
      </fieldset>
      <fieldset>
        <legend>编辑视图</legend>
        <div className={base.choices}>
          <button
            aria-pressed={settings.view === 'spread'}
            onClick={() => update('view', 'spread')}
          >
            返回全画布
          </button>
          <button aria-pressed={settings.view === 'page'} onClick={() => update('view', 'page')}>
            单屏放大
          </button>
        </div>
        {settings.view === 'page' && (
          <div className={base.pager + ' ' + styles.pages}>
            <button disabled={!page} onClick={() => update('currentPage', page - 1)}>
              ← 上一屏
            </button>
            <output>
              {page + 1} / {count}
            </output>
            <button disabled={page >= count - 1} onClick={() => update('currentPage', page + 1)}>
              下一屏 →
            </button>
          </div>
        )}
      </fieldset>
    </div>
  );
}
