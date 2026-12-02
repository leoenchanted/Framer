import { forwardRef, useLayoutEffect, useRef, useState, useImperativeHandle } from 'react';

function PrintItem({ item, scale }) {
  const style = {
    position: 'absolute',
    left: item.x * scale,
    top: item.y * scale,
    width: item.w * scale,
    height: item.h * scale,
    transform: item.rotate ? 'rotate(' + item.rotate + 'deg)' : undefined,
  };
  if (item.block) {
    const b = item.block;
    return (
      <div style={style}>
        <div
          style={{
            width: b.w,
            height: b.h,
            boxSizing: 'border-box',
            padding: b.padding,
            transformOrigin: '0 0',
            transform: 'scale(' + style.width / b.w + ', ' + style.height / b.h + ')',
            font: '400 ' + b.fontSize + 'px ' + b.font,
            lineHeight: b.lineHeight + 'px',
            color: b.color,
            textAlign: b.align,
          }}
        >
          {b.lines.map((line, i) => (
            <div key={i} style={{ height: b.lineHeight, whiteSpace: 'pre' }}>
              {line}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (item.crop) {
    const c = item.crop;
    return (
      <div style={{ ...style, overflow: 'hidden' }}>
        <img
          alt=""
          draggable="false"
          src={item.src}
          style={{
            position: 'absolute',
            maxWidth: 'none',
            width: 100 / c.w + '%',
            height: 100 / c.h + '%',
            left: (-100 * c.x) / c.w + '%',
            top: (-100 * c.y) / c.h + '%',
          }}
        />
      </div>
    );
  }
  if (item.src)
    return (
      <img
        alt=""
        draggable="false"
        src={item.src}
        style={{ ...style, maxWidth: 'none', objectFit: item.fit || 'fill' }}
      />
    );
  if (item.text != null)
    return (
      <span
        style={{
          ...style,
          display: 'flex',
          alignItems: 'center',
          justifyContent: item.align || 'center',
          whiteSpace: 'pre',
          color: item.color,
          font: (item.weight || 600) + ' ' + item.size * scale + 'px ' + (item.font || 'monospace'),
        }}
      >
        {item.text}
      </span>
    );
  return <div style={{ ...style, background: item.color }} />;
}

export default forwardRef(function PrintPreview(
  { scene, className, children, outsideControls = false },
  ref
) {
  const root = useRef(null);
  const [bounds, setBounds] = useState({ width: 1, height: 1 });
  useImperativeHandle(ref, () => root.current);
  useLayoutEffect(() => {
    const holder = root.current.closest('[data-preview-bounds]');
    if (!holder) return;
    function measure() {
      setBounds({ width: holder.clientWidth, height: holder.clientHeight });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(holder);
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(bounds.width / scene.width, bounds.height / scene.height);
  return (
    <div
      ref={root}
      className={className}
      data-template-root
      data-export-base-width={scene.width}
      data-export-base-height={scene.height}
      data-export-mode="scale-preview"
      style={{
        position: 'relative',
        width: scene.width * scale,
        height: scene.height * scale,
        flex: 'none',
        overflow: outsideControls ? 'visible' : 'hidden',
        background: scene.background,
      }}
    >
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {scene.items.map((item, i) => (
          <PrintItem key={item.id ?? i} item={item} scale={scale} />
        ))}
      </div>
      {typeof children === 'function' ? children(scale) : children}
    </div>
  );
});
