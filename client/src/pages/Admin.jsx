import { useState, useEffect } from 'react';
import api from '../services/api';

export default function Admin() {
  const [stats, setStats] = useState({ users: 0, habits: 0, logs: 0 });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
      setError('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Удалить пользователя ${name}? Все его привычки и записи будут удалены безвозвратно.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка удаления');
    }
  };

  if (loading) return <div style={{ padding: '100px', textAlign: 'center', fontSize: '24px' }}>Загрузка панели...</div>;
  if (error) return <div style={{ padding: '100px', textAlign: 'center', color: '#ef4444', fontSize: '20px' }}>{error}</div>;

  return (
    <div style={{ background: 'var(--bg-card-pink)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
    
      <header className="header">
        <div style={{ display: 'flex', gap: '20px' }}>
          <span className="nav-link" onClick={() => window.location.href = '/dashboard'}>Мои привычки</span>
          <span className="nav-link" onClick={() => window.location.href = '/analytics'}>Статистика</span>
          <span className="nav-link active">Админ панель</span>
          <span className="nav-link" onClick={() => window.location.href = '/profile'}>Личный кабинет</span>
        </div>
        <span className="nav-link light" onClick={() => window.location.href = '/login'}>Выйти</span>
      </header>

      <div style={{ flex: 1, padding: '32px 48px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <h1 style={{ fontSize: 'var(--font-heading)', color: 'var(--text-primary)', margin: 0 }}>Админ панель</h1>

        {/* Мини-статистика */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          <div className="card" style={{ textAlign: 'center', padding: '24px' }}>
            <div style={{ fontSize: '40px', fontWeight: 600, color: 'var(--bg-input)' }}>{stats.users}</div>
            <div style={{ fontSize: '18px', color: 'var(--text-primary)' }}>Пользователей</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '24px' }}>
            <div style={{ fontSize: '40px', fontWeight: 600, color: 'var(--bg-input)' }}>{stats.habits}</div>
            <div style={{ fontSize: '18px', color: 'var(--text-primary)' }}>Привычек</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '24px' }}>
            <div style={{ fontSize: '40px', fontWeight: 600, color: 'var(--bg-input)' }}>{stats.logs}</div>
            <div style={{ fontSize: '18px', color: 'var(--text-primary)' }}>Записей выполнения</div>
          </div>
        </div>

        {/* Таблица пользователей */}
        <div className="card" style={{ background: 'var(--bg-card-mint)', padding: '24px', overflowX: 'auto' }}>
          <h2 style={{ fontSize: 'var(--font-subheading)', color: 'var(--text-primary)', marginBottom: '20px' }}>Управление пользователями</h2>
          
          {users.length === 0 ? (
            <p style={{ textAlign: 'center', fontSize: '18px', color: 'var(--text-muted)', padding: '20px' }}>
              Зарегистрированных пользователей пока нет
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '18px', minWidth: '800px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>ID</th>
                  <th style={{ padding: '12px' }}>ФИО</th>
                  <th style={{ padding: '12px' }}>Email</th>
                  <th style={{ padding: '12px' }}>Роль</th>
                  <th style={{ padding: '12px' }}>Дата регистрации</th>
                  <th style={{ padding: '12px' }}>Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(78,90,88,0.2)' }}>
                    <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '14px' }}>{u.id.slice(0, 8)}...</td>
                    <td style={{ padding: '12px' }}>{u.full_name}</td>
                    <td style={{ padding: '12px' }}>{u.email}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        background: u.role === 'admin' ? 'var(--bg-input)' : 'rgba(91,107,104,0.15)',
                        color: u.role === 'admin' ? 'var(--text-light)' : 'var(--text-primary)',
                        padding: '4px 12px', borderRadius: '12px', fontSize: '14px'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{u.created_at}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => handleDelete(u.id, u.full_name)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px', fontFamily: 'inherit' }}
                      >
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}