import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button.jsx';

export default function BackButton() {
  const navigate = useNavigate();
  return (
    <Button variant="back" onClick={() => navigate('/')}>
      ← 返回市场
    </Button>
  );
}
