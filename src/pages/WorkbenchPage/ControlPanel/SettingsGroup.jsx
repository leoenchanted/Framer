export default function SettingsGroup({ label, children }) {
  return (
    <fieldset className="insp-section">
      <legend className="insp-label">{label}</legend>
      {children}
    </fieldset>
  );
}
