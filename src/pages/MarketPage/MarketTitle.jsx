import { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './MarketTitle.module.css';

const frames = [
  { src: 'ridge', name: '山脊', alt: '横跨山谷的群峰与前景的松林' },
  { src: 'lake', name: '湖面', alt: '碧绿湖面上的小舟与远山' },
  { src: 'valley', name: '倒影', alt: '峰峦和林间小屋映在平静的湖面' },
];
export default function MarketTitle({ mode }) {
  const [index, setIndex] = useState(0);
  if (mode === 'hidden')
    return (
      <header className={styles.lab}>
        <small>WORKING PROOFS</small>
        <h1>隐藏模板测试区</h1>
      </header>
    );
  const frame = frames[index],
    next = frames[(index + 1) % frames.length];
  return (
    <section className={styles.hero} aria-label="摄影边框工作室">
      <div className={styles.copy}>
        <div className={styles.kicker}>
          <i />
          摄影边框工作室
        </div>
        <h1>
          Frame
          <br />
          <em>
            Studies<span>.</span>
          </em>
        </h1>
        <p>
          为摄影作品装帧。把一组影像编成胶卷、
          <br className={styles.break} />
          配色卡，或一页相机手记。
        </p>
        <Link to="/edit/film-roll" className={styles.cta}>
          打开胶片拼接 <span>↗</span>
        </Link>
      </div>
      <figure className={styles.figure}>
        <div className={styles.strip}>
          <div className={styles.rail}>
            <span>FRAME.OS &nbsp; 135 COLOR FILM</span>
            <span>{String(index + 1).padStart(2, '0')} &nbsp; ▸</span>
          </div>
          <div className={styles.windows}>
            <img
              key={frame.src}
              src={'/studio/' + frame.src + '.jpg'}
              alt={frame.alt}
              fetchPriority="high"
            />
            <img src={'/studio/' + next.src + '.jpg'} alt="" />
          </div>
          <div className={styles.bottomRail}>
            <span>{String(index + 1).padStart(2, '0')}A</span>
            <i />
            <span>FRAME STUDIES</span>
          </div>
        </div>
        <figcaption>
          <span>
            <b>FIG. {String(index + 1).padStart(2, '0')}</b> &nbsp; {frame.name} / 胶片习作
          </span>
          <div>
            <button aria-label="上一幅样片" onClick={() => setIndex((index + 2) % 3)}>
              ←
            </button>
            <button aria-label="下一幅样片" onClick={() => setIndex((index + 1) % 3)}>
              →
            </button>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}
