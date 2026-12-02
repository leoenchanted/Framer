import Button from '../../../components/ui/Button.jsx';

export default function ExportButton({ onClick, disabled }) {
  return (
    <Button id="export-action" variant="dark" onClick={onClick} disabled={disabled}>
      导出成片 ↓
    </Button>
  );
}
