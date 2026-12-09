import Input from '../../components/ui/Input.jsx';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';

export default function VintageFilmControls({ settings, onSettingChange }) {
  return (
    <SettingsGroup label="实验区参数">
      <Input
        aria-label="日期印记"
        value={settings.dateText || ''}
        placeholder="日期印记"
        maxLength={32}
        onChange={value => onSettingChange('dateText', value)}
      />
    </SettingsGroup>
  );
}
