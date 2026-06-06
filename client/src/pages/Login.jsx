import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка входа');
    }
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div />
        <Link to="/register" className="nav-link" style={{ textDecoration: 'underline' }}>Войти/Зарегистрироваться</Link>
      </header>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <form onSubmit={handleSubmit} className="card" style={{ width: '796px', height: '440px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
          <h1 style={{ fontSize: '40px', color: 'var(--text-primary)', marginBottom: '10px' }}>Вход</h1>
          {error && <p style={{ color: '#ef4444', fontSize: '18px', textAlign: 'center' }}>{error}</p>}
          <input type="email" placeholder="Email" className="input-field" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="Пароль" className="input-field" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit" className="btn-primary">Войти</button>
          <p style={{ marginTop: '10px', fontSize: '20px', color: 'var(--text-primary)' }}>Нет аккаунта? <Link to="/register" style={{ textDecoration: 'underline' }}>Зарегистрироваться</Link></p>
        </form>
      </div>
    </div>
  );
}