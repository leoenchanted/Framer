import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button.jsx';

export default function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || '/';

  return (
    <Button variant="back" onClick={() => navigate(returnTo)}>
      ← 返回市场
    </Button>
  );
}
