import Button from '../../../components/ui/Button.jsx';

export default function ExportButton({ onClick, disabled }) {
  return (
    <Button id="export-action" variant="dark" onClick={onClick} disabled={disabled}>
      生成并导出
    </Button>
  );
}
