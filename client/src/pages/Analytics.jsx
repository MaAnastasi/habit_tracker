import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import html2canvas from 'html2canvas';

export default function Analytics() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/analytics/stats');
      setStats(data);
    } catch (err) { console.error('Ошибка загрузки статистики:', err); }
    finally { setLoading(false); }
  };

  const handleDownloadChart = async () => {
    if (!chartRef.current) return;
    try {
      const canvas = await html2canvas(chartRef.current, { backgroundColor: '#F2C9C7', scale: 2 });
      const link = document.createElement('a');
      link.download = `habit-analytics-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) { console.error('Ошибка экспорта:', err); }
  };

  const getLocalDateStr = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const chartData = stats ? processWeeklyData(stats.weekly_progress) : [];
  const maxCount = chartData.length ? Math.max(...chartData.map(d => d.count)) : 0;
  const yMax = Math.max(stats?.total_habits || 0, maxCount, 1);

  function processWeeklyData(dbData) {
    const days = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = getLocalDateStr(d);
      const found = dbData?.find(row => row.log_date?.split('T')[0] === dateStr);
      days.push({
        date: dateStr,
        label: d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
        count: found ? found.completed : 0
      });
    }
    return days;
  }

  if (loading) return <div style={{ padding: '100px', textAlign: 'center', fontSize: '24px' }}>Загрузка статистики...</div>;

  const completionRate = stats?.total_habits > 0 ? Math.round((stats.completed_today / stats.total_habits) * 100) : 0;

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div style={{ display: 'flex', gap: '20px' }}>
          <span className="nav-link" onClick={() => window.location.href = '/dashboard'}>Мои привычки</span>
          <span className="nav-link active">Статистика</span>
          {user?.role === 'admin' && <span className="nav-link" onClick={() => window.location.href = '/admin'}>Админка</span>}
          <span className="nav-link" onClick={() => window.location.href = '/profile'}>Личный кабинет</span>
        </div>
        <span className="nav-link light" onClick={() => window.location.href = '/login'}>Выйти</span>
      </header>

      <div style={{ flex: 1, padding: '32px 48px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        <h1 style={{ fontSize: 'var(--font-heading)', color: 'var(--text-primary)', margin: 0 }}>Прогресс за неделю</h1>

        <div ref={chartRef} className="card" style={{ background: 'var(--bg-card-pink)', padding: '32px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <h3 style={{ fontSize: 'var(--font-subheading)', margin: 0, color: 'var(--text-primary)' }}>Выполнение привычек по дням</h3>
            <button className="btn-primary" style={{ background: 'var(--bg-input)', width: '200px' }} onClick={handleDownloadChart}>
              Скачать график
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'stretch', gap: '16px', height: '320px' }}>
            
            <div style={{ 
              width: '30px', 
              display: 'flex', 
              flexDirection: 'column', 
              justifyContent: 'space-between', 
              paddingRight: '10px', 
              borderRight: '2px solid var(--border-color)'
            }}>
              <span style={{ fontSize: '16px', color: 'var(--text-primary)', textAlign: 'right' }}>{yMax}</span>
              <span style={{ fontSize: '16px', color: 'var(--text-primary)', textAlign: 'right' }}>0</span>
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

              <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                {chartData.map((item, idx) => (
                  <div key={idx} style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: '100%' }}>
                    <div style={{
                      width: '100%', maxWidth: '45px',
                      height: `${(item.count / yMax) * 100}%`,
                      background: 'var(--bg-input)',
                      borderRadius: '6px 6px 0 0',
                      minHeight: item.count > 0 ? '4px' : '0',
                      transition: 'height 0.3s'
                    }} />
                  </div>
                ))}
              </div>

              <div style={{ height: '2px', background: 'var(--border-color)', margin: '6px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', height: '24px' }}>
                {chartData.map((item, idx) => (
                  <span key={idx} style={{ flex: 1, textAlign: 'center', fontSize: '14px', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                    {item.label}
                  </span>
                ))}
              </div>

            </div>
          </div>
        </div>

        {/* Метрики */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
          <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
            <div style={{ fontSize: '48px', fontWeight: 600, color: 'var(--bg-input)' }}>{completionRate}%</div>
            <div style={{ fontSize: '20px', color: 'var(--text-primary)', marginTop: '8px' }}>Прогресс сегодня</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
            <div style={{ fontSize: '48px', fontWeight: 600, color: 'var(--bg-input)' }}>{stats?.completed_today} / {stats?.total_habits}</div>
            <div style={{ fontSize: '20px', color: 'var(--text-primary)', marginTop: '8px' }}>Выполнено всего</div>
          </div>
          <div className="card" style={{ textAlign: 'center', padding: '32px' }}>
            <div style={{ fontSize: '48px', fontWeight: 600, color: 'var(--bg-input)' }}>{stats?.total_completed}</div>
            <div style={{ fontSize: '20px', color: 'var(--text-primary)', marginTop: '8px' }}>Всего отметок</div>
          </div>
        </div>
      </div>
    </div>
  );
}