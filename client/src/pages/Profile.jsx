import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const handleDeleteProfile = async () => {
    if (!confirm('ВНИМАНИЕ: Это действие нельзя отменить. Все ваши привычки, файлы и статистика будут удалены безвозвратно. Продолжить?')) return;
    setDeleting(true);
    try {
      await api.delete('/auth/me');
      logout();
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка удаления профиля');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div style={{ display: 'flex', gap: '20px' }}>
          <span className="nav-link" onClick={() => window.location.href = '/dashboard'}>Мои привычки</span>
          <span className="nav-link" onClick={() => window.location.href = '/analytics'}>Статистика</span>
          {user?.role === 'admin' && <span className="nav-link" onClick={() => window.location.href = '/admin'}>Админ панель</span>}
          <span className="nav-link active">Личный кабинет</span>
        </div>
        <span className="nav-link light" onClick={() => window.location.href = '/login'}>Выйти</span>
      </header>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div className="card" style={{ width: '796px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', padding: '40px 32px' }}>
          <div style={{ 
            width: '120px', height: '120px', border: '3px solid var(--text-light)',
            background: 'var(--bg-input)', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '48px', color: 'var(--text-light)', marginBottom: '10px'
          }}>
            👤
          </div>

          <h2 style={{ fontSize: '32px', color: 'var(--text-light)', margin: '0' }}>
            {user?.full_name || 'Пользователь'}
          </h2>
          <p style={{ fontSize: '22px', color: 'var(--text-light)', margin: '0 0 10px' }}>
            {user?.email || 'user@example.com'}
          </p>

          <input type="text" className="input-field" defaultValue={user?.full_name} readOnly style={{ maxWidth: '100%', opacity: 0.8, cursor: 'not-allowed' }} />
          <input type="email" className="input-field" defaultValue={user?.email} readOnly style={{ maxWidth: '100%', opacity: 0.8, cursor: 'not-allowed' }} />

          <button 
            className="btn-primary" 
            style={{ 
              background: 'transparent', border: '2px solid #ef4444', color: '#ef4444',
              maxWidth: '300px', marginTop: '20px'
            }}
            onClick={handleDeleteProfile}
            disabled={deleting}
          >
            {deleting ? 'Удаление...' : 'Удалить профиль'}
          </button>
        </div>
      </div>
    </div>
  );
}