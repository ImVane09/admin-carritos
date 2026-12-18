import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { consumeSessionNotice } from '../utils/sessionNotice';
import LoginBrandPanel from '../components/login/LoginBrandPanel';
import LoginForm from '../components/login/LoginForm';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(consumeSessionNotice);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!email || !password) {
      setError('Todos los campos son obligatorios.');
      return;
    }

    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (!result.success) {
      setError(result.error || 'Error de autenticación');
      return;
    }

    navigate(from, { replace: true });
  };

  return (
    <div className="login-container">
      <section className="login-form-side">
        <LoginForm
          email={email}
          password={password}
          error={error}
          loading={loading}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
          onSubmit={handleSubmit}
        />
      </section>
      <section className="login-brand-side">
        <LoginBrandPanel />
      </section>
    </div>
  );
}
