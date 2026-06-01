import Button from '../../../components/ui/Button.jsx';

export default function ExportButton({ onClick, disabled }) {
  return (
    <Button variant="dark" onClick={onClick} disabled={disabled}>
      💾 导出原图高清文件
    </Button>
  );
}
