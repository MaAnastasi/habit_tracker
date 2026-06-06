import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [full_name, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(full_name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации');
    }
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div />
        <Link to="/login" className="nav-link" style={{ textDecoration: 'underline' }}>Войти/Зарегистрироваться</Link>
      </header>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <form onSubmit={handleSubmit} className="card" style={{ width: '796px', height: '520px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
          <h1 style={{ fontSize: '40px', color: 'var(--text-primary)', marginBottom: '10px' }}>Регистрация</h1>
          {error && <p style={{ color: '#ef4444', fontSize: '18px', textAlign: 'center' }}>{error}</p>}
          <input type="text" placeholder="ФИО" className="input-field" value={full_name} onChange={e => setFullName(e.target.value)} required />
          <input type="email" placeholder="Email" className="input-field" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="Пароль" className="input-field" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit" className="btn-primary">Зарегистрироваться</button>
        </form>
      </div>
    </div>
  );
}