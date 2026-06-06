import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout({ isAdmin = false }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    // Временная заглушка — в 3.2 добавим реальную логику
    navigate('/login');
  };

  return (
    <>
      <header className="header">
        <div style={{ display: 'flex', gap: '20px' }}>
          {!isAdmin && (
            <>
              <span 
                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
                onClick={() => navigate('/dashboard')}
              >
                Мои привычки
              </span>
              <span 
                className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}
                onClick={() => navigate('/analytics')}
              >
                Статистика
              </span>
            </>
          )}
          <span 
            className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
            onClick={() => navigate('/profile')}
          >
            Личный кабинет
          </span>
          {isAdmin && (
            <span className="nav-link" style={{ fontWeight: 600 }}>
              Админ панель
            </span>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          {user && <span style={{ fontSize: '24px', color: 'var(--text-primary)' }}>
            {user.full_name?.split(' ')[0]}
          </span>}
          <span className="nav-link light" onClick={handleLogout}>Выйти</span>
        </div>
      </header>
      
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}