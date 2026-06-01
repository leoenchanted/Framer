import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import Button from '../../components/ui/Button.jsx';

export default function DeviceFrameControls({ settings, onSettingChange }) {
  return (
    <>
      <SettingsGroup label="设备类型 (Device Type)">
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            variant={settings.deviceType === 'phone' ? 'dark' : 'default'}
            onClick={() => onSettingChange('deviceType', 'phone')}
            className="small"
          >
            📱 手机
          </Button>
          <Button
            variant={settings.deviceType === 'laptop' ? 'dark' : 'default'}
            onClick={() => onSettingChange('deviceType', 'laptop')}
            className="small"
          >
            💻 笔记本
          </Button>
        </div>
      </SettingsGroup>
      <SettingsGroup label="设备颜色 (Device Color)">
        <ColorPicker
          value={settings.deviceColor || '#333333'}
          onChange={(v) => onSettingChange('deviceColor', v)}
        />
      </SettingsGroup>
    </>
  );
}
