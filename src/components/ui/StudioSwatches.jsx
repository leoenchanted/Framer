export default function StudioSwatches({ label, colors, value, onChange }) {
  const unique = [...new Set(colors.map(color => color.toLowerCase()))];
  return (
    <div className="swatch-row" role="group" aria-label={label}>
      {unique.map(color => (
        <button
          type="button"
          key={color}
          className={'swatch-dot' + (color === value.toLowerCase() ? ' active' : '')}
          aria-label={`使用色值 ${color.toUpperCase()}`}
          aria-pressed={color === value.toLowerCase()}
          title={color.toUpperCase()}
          style={{ backgroundColor: color }}
          onClick={() => onChange(color)}
        />
      ))}
      <label className="color-picker-wrap" style={{ backgroundColor: value }}>
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={event => onChange(event.target.value)}
        />
      </label>
    </div>
  );
}
