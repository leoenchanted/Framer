import StudioSwitch from '../../components/ui/StudioSwitch.jsx';
import SettingsGroup from '../../pages/WorkbenchPage/ControlPanel/SettingsGroup.jsx';
import ColorPicker from '../../components/ui/ColorPicker.jsx';
import RangeSlider from '../../components/ui/RangeSlider.jsx';

export default function SplitColorControls({ settings, onSettingChange }) {
  return (
    <>
      <SettingsGroup label="实验区参数">
        <StudioSwitch
          label="显示色值"
          checked={settings.showHex}
          onChange={value => onSettingChange('showHex', value)}
        />
      </SettingsGroup>
      <SettingsGroup label="色块颜色 (Split Color)">
        <ColorPicker
          value={settings.splitColor || '#4A90D9'}
          onChange={v => onSettingChange('splitColor', v)}
        />
      </SettingsGroup>
      <SettingsGroup label="色块比例 (Split Ratio %)">
        <RangeSlider
          value={settings.splitRatio || 40}
          min={15}
          max={85}
          step={5}
          onChange={v => onSettingChange('splitRatio', v)}
        />
      </SettingsGroup>
    </>
  );
}
