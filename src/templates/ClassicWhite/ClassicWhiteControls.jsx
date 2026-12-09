import StudioSwitch from '../../components/ui/StudioSwitch.jsx';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';

export default function Controls({ settings, onSettingChange }) {
  return (
    <SettingsGroup label="实验区参数">
      <StudioSwitch
        label="显示参数"
        checked={settings.showExif !== false}
        onChange={value => onSettingChange('showExif', value)}
      />
    </SettingsGroup>
  );
}
