import styles from './TemplateSample.module.css';

export default function TemplateSample({ id, paper = '#ebe4d7' }) {
  if (id === 'swipe-collage')
    return (
      <div className={styles.sample + ' ' + styles.swipe} aria-hidden="true">
        <div className={styles.panels}>
          {[0, 1, 2].map(i => (
            <div key={i}>
              <img src="/studio/ridge.jpg" alt="" style={{ left: -100 * i + '%' }} />
            </div>
          ))}
        </div>
      </div>
    );
  if (id === 'social-canvas')
    return (
      <div className={styles.sample + ' ' + styles.social} aria-hidden="true">
        <div className={styles.paper}>
          <img src="/studio/valley.jpg" alt="" />
        </div>
      </div>
    );
  if (id === 'film-roll')
    return (
      <div aria-hidden="true" className={styles.sample + ' ' + styles.film}>
        <div className={styles.miniRoll}>
          <div className={styles.filmCells}>
            {['lake', 'valley', 'ridge'].map((p, i) => (
              <div key={p}>
                <small>{i + 1} &nbsp; COLOR 400</small>
                <img src={'/studio/' + p + '.jpg'} alt="" />
              </div>
            ))}
          </div>
          <img className={styles.can} src="/studio/canister.png" alt="" />
        </div>
      </div>
    );
  if (id === 'camera-print')
    return (
      <div aria-hidden="true" className={styles.sample + ' ' + styles.camera}>
        <div className={styles.cameraSheet}>
          <div className={styles.cameraBody}>
            <img src="/studio/fuji-xt2.png" alt="" />
            <img src="/studio/ridge.jpg" alt="" />
          </div>
          <img className={styles.cameraPhoto} src="/studio/ridge.jpg" alt="" />
          <small>FUJIFILM X-T2 &nbsp; / &nbsp; 35mm · f/8</small>
        </div>
      </div>
    );
  if (id === 'palette-card')
    return (
      <div aria-hidden="true" className={styles.sample + ' ' + styles.palette}>
        <div className={styles.paletteSheet}>
          <img src="/studio/lake.jpg" alt="" />
          <div>
            <small>#C5D5BC</small>
            <i>Stillwater</i>
          </div>
        </div>
      </div>
    );
  return (
    <div
      className={styles.sample + ' ' + styles.other}
      style={{ backgroundColor: paper }}
      aria-hidden="true"
    >
      <img src="/studio/valley.jpg" alt="" />
    </div>
  );
}
