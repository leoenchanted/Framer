export default function TemplateSample({ id }) {
  switch (id) {
    case 'palette-card':
      return (
        <div className="pv-palette-wrap">
          <div
            className="pv-palette-photo"
            style={{ background: 'linear-gradient(150deg,#2B394A,#945D44 65%,#DF9F74)' }}
          />
          <div
            className="pv-palette-block"
            style={{
              background: '#A65A3E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FAF9F6',
              fontFamily: 'var(--font-serif)',
              fontSize: '13px',
            }}
          >
            秋山
          </div>
        </div>
      );
    case 'social-canvas':
      return (
        <div className="pv-social-frame">
          <div
            style={{
              width: '100%',
              height: '78%',
              borderRadius: '3px',
              background: 'linear-gradient(145deg,#1C3144,#5E88A3,#C5D6E0)',
            }}
          />
        </div>
      );
    case 'swipe-collage':
      return (
        <div className="pv-swipe-wrap">
          <div
            className="pv-swipe-panel"
            style={{ background: 'linear-gradient(160deg,#1F2A33,#4A6A7C)' }}
          />
          <div
            className="pv-swipe-panel"
            style={{ background: 'linear-gradient(160deg,#2C4251,#7EA5B8)' }}
          />
          <div
            className="pv-swipe-panel"
            style={{ background: 'linear-gradient(160deg,#405E70,#B3CBD6)' }}
          />
        </div>
      );
    case 'film-roll':
      return (
        <div className="pv-film-wrap">
          <div className="pv-film-canister">400</div>
          <div className="pv-film-strip">
            <div
              style={{
                flex: '1',
                height: '100%',
                borderRadius: '2px',
                background: 'linear-gradient(135deg,#253340,#7C8E9E)',
              }}
            />
            <div
              style={{
                flex: '1',
                height: '100%',
                borderRadius: '2px',
                background: 'linear-gradient(135deg,#4F3A2C,#BD885A)',
              }}
            />
            <div
              style={{
                flex: '1',
                height: '100%',
                borderRadius: '2px',
                background: 'linear-gradient(135deg,#1E2D28,#5A7D70)',
              }}
            />
          </div>
        </div>
      );
    case 'camera-print':
      return (
        <div className="pv-camera-wrap">
          <div className="pv-camera-body">
            <div
              className="pv-camera-lcd"
              style={{ background: 'linear-gradient(140deg,#2D3845,#8F7B67)' }}
            />
          </div>
          <div
            style={{
              width: '100%',
              flex: '1',
              borderRadius: '2px',
              background: 'linear-gradient(140deg,#2D3845,#8F7B67,#D6C2AA)',
            }}
          />
        </div>
      );
    case 'single-character':
      return (
        <div className="pv-character-print">
          <img src="/studio/sample-coast.jpg" alt="" loading="lazy" />
          <span>
            静<i>。</i>
          </span>
        </div>
      );
    default:
      return (
        <div
          style={{
            width: '140px',
            height: '150px',
            background: id === 'cyber-dark' ? '#121218' : '#FAF9F6',
            borderRadius: '4px',
            padding: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxShadow: '0 12px 26px rgba(0,0,0,0.16)',
          }}
        >
          <div
            style={{
              flex: '1',
              borderRadius: '2px',
              background: 'linear-gradient(145deg,#222C38,#7D6857,#CBB59D)',
            }}
          />
          <div style={{ height: '8px', display: 'flex', gap: '4px' }}>
            <span style={{ flex: '1', background: '#222C38', borderRadius: '2px' }} />
            <span style={{ flex: '1', background: '#7D6857', borderRadius: '2px' }} />
            <span style={{ flex: '1', background: '#CBB59D', borderRadius: '2px' }} />
          </div>
        </div>
      );
  }
}
