import StudioSwitch from '../../components/ui/StudioSwitch.jsx';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';

export default function Controls({ settings, onSettingChange }) {
  return (
    <SettingsGroup label="实验区参数">
      <StudioSwitch
        label="暗色底栏"
        checked={settings.darkTheme}
        onChange={value => onSettingChange('darkTheme', value)}
      />
    </SettingsGroup>
  );
}
