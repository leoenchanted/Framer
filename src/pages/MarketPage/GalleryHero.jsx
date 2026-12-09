import { OpticalLink } from '../../components/optics/OpticalStudio.jsx';

export default function GalleryHero({ onBrowse, onDemo, routeState }) {
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="hero-kicker-bar" />
            <span>OPTICAL EDITORIAL STUDIO</span>
          </div>
          <h1 className="hero-title">
            <span className="hero-line-mask">
              <span className="hero-line-inner">让每一帧影像，</span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner">拥有画册级的</span>
            </span>
            <span className="hero-line-mask">
              <span className="hero-line-inner">构图与呼吸感。</span>
            </span>
          </h1>
          <p className="hero-desc">
            专为摄影师打造的浏览器影像工作台。主色提取、跨屏拼图、35mm
            胶片拼接与实体相机手记，全部在本地完成高像素渲染与无损导出。
          </p>
          <div className="hero-actions">
            <button
              className="btn-primary"
              id="hero-scroll-btn"
              data-cursor="magnet"
              type="button"
              onClick={onBrowse}
            >
              浏览模板
            </button>
            <button
              className="btn-ghost"
              id="hero-demo-btn"
              data-cursor="magnet"
              type="button"
              onClick={onDemo}
            >
              载入示例体验
            </button>
          </div>
        </div>
        <div className="hero-stage-wrap" id="hero-stage-wrap">
          <div className="hero-stage" id="hero-stage">
            <OpticalLink
              className="specimen specimen-palette"
              data-depth="1.15"
              data-cursor="card"
              to="/edit/palette-card"
              state={routeState}
              aria-label="主色吸取卡片"
            >
              <div
                style={{
                  borderRadius: '4px',
                  background: 'linear-gradient(155deg,#2D3A4B,#8C5A44 62%,#D99B72)',
                }}
              />
              <div
                style={{
                  borderRadius: '4px',
                  background: '#A65A3E',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: '8px',
                  color: '#FAF9F6',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '15px',
                    letterSpacing: '0.08em',
                  }}
                >
                  秋山暮色
                </span>
                <span
                  className="tabular-nums"
                  style={{ fontSize: '9px', opacity: '0.78', marginTop: '4px' }}
                >
                  #A65A3E
                </span>
              </div>
            </OpticalLink>
            <OpticalLink
              className="specimen specimen-film"
              data-depth="1.5"
              data-cursor="card"
              to="/edit/film-roll"
              state={routeState}
              aria-label="胶片拼接"
            >
              <div
                style={{
                  width: '36px',
                  height: '100%',
                  background: 'linear-gradient(90deg,#25252A,#3F3F47,#18181C)',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '9px',
                  color: '#F5B841',
                }}
              >
                400
              </div>
              <div
                style={{
                  flex: '1',
                  height: '82%',
                  borderTop: '3px dashed rgba(255,255,255,0.32)',
                  borderBottom: '3px dashed rgba(255,255,255,0.32)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3,1fr)',
                  gap: '5px',
                  padding: '6px 4px',
                }}
              >
                <div
                  style={{
                    background: 'linear-gradient(135deg,#23303E,#687B8C)',
                    borderRadius: '2px',
                  }}
                />
                <div
                  style={{
                    background: 'linear-gradient(135deg,#4B3B2F,#B58258)',
                    borderRadius: '2px',
                  }}
                />
                <div
                  style={{
                    background: 'linear-gradient(135deg,#1D2926,#587A6D)',
                    borderRadius: '2px',
                  }}
                />
              </div>
            </OpticalLink>
            <OpticalLink
              className="specimen specimen-social"
              data-depth="0.85"
              data-cursor="card"
              to="/edit/social-canvas"
              state={routeState}
              aria-label="社媒画布"
            >
              <div
                style={{
                  flex: '1',
                  borderRadius: '3px',
                  background: 'linear-gradient(150deg,#1F3347,#5E88A3,#C5D6E0)',
                }}
              />
              <div
                className="tabular-nums"
                style={{
                  fontSize: '9px',
                  color: '#5F626B',
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: '8px',
                }}
              >
                <span>3 : 4 RATIO</span>
                <span>1800PX</span>
              </div>
            </OpticalLink>
            <OpticalLink
              className="specimen specimen-camera"
              data-depth="0.65"
              data-cursor="card"
              to="/edit/camera-print"
              state={routeState}
              aria-label="相机手记"
            >
              <div
                style={{
                  width: '100%',
                  height: '68px',
                  background: '#1A1A1E',
                  borderRadius: '4px',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    width: '74%',
                    height: '100%',
                    borderRadius: '2px',
                    background: 'linear-gradient(140deg,#2B3542,#8E7A66)',
                  }}
                />
              </div>
              <div
                style={{
                  width: '100%',
                  height: '96px',
                  borderRadius: '2px',
                  background: 'linear-gradient(140deg,#2B3542,#8E7A66,#D8C5AE)',
                }}
              />
              <div
                className="tabular-nums"
                style={{
                  fontSize: '8px',
                  color: '#52525B',
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>FUJIFILM X-T2</span>
                <span>35mm f/1.4</span>
              </div>
            </OpticalLink>
          </div>
        </div>
      </section>
      <div className="marquee-wrap">
        <div className="marquee-track" id="marquee-track">
          <div className="marquee-group">
            <span>LOCAL CANVAS ENGINE</span>
            <span className="marquee-sep" />
            <span>K-MEANS PALETTE</span>
            <span className="marquee-sep" />
            <span>35MM &amp; 120 FILM</span>
            <span className="marquee-sep" />
            <span>EXIF BINARY PARSER</span>
            <span className="marquee-sep" />
            <span>LOSSLESS PNG &amp; ZIP</span>
            <span className="marquee-sep" />
            <span>MULTI-SCREEN COLLAGE</span>
            <span className="marquee-sep" />
          </div>
          <div className="marquee-group" aria-hidden="true">
            <span>LOCAL CANVAS ENGINE</span>
            <span className="marquee-sep" />
            <span>K-MEANS PALETTE</span>
            <span className="marquee-sep" />
            <span>35MM &amp; 120 FILM</span>
            <span className="marquee-sep" />
            <span>EXIF BINARY PARSER</span>
            <span className="marquee-sep" />
            <span>LOSSLESS PNG &amp; ZIP</span>
            <span className="marquee-sep" />
            <span>MULTI-SCREEN COLLAGE</span>
            <span className="marquee-sep" />
          </div>
        </div>
      </div>
    </>
  );
}
