export default function StudioSwitch({ label, checked, onChange }) {
  return (
    <div className="insp-row">
      <span>{label}</span>
      <button
        type="button"
        className={'switch' + (checked ? ' on' : '')}
        role="switch"
        aria-label={label}
        aria-checked={Boolean(checked)}
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}
