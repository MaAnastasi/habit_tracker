import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editHabit, setEditHabit] = useState(null);
  
  const [formData, setFormData] = useState({
    title: '', description: '', frequency: 'daily', start_date: new Date().toISOString().split('T')[0]
  });
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => { fetchHabits(); }, []);

  const fetchHabits = async () => {
    try {
      const { data } = await api.get('/habits');
      setHabits(data);
    } catch (err) { console.error('Ошибка загрузки:', err); }
    finally { setLoading(false); }
  };

  const isDueToday = (habit) => {
    if (!habit.start_date) return true;
    const start = new Date(habit.start_date);
    const today = new Date();
    const diffDays = Math.floor((today - start) / (1000 * 60 * 60 * 24));
    if (habit.frequency === 'daily') return true;
    if (habit.frequency === 'every-2-days') return diffDays % 2 === 0;
    if (habit.frequency === 'weekly') return diffDays % 7 === 0;
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let habitId = editHabit?.id;
      if (editHabit) {
        await api.put(`/habits/${editHabit.id}`, { ...formData, file_url: editHabit.file_url || null });
      } else {
        const { data } = await api.post('/habits', { ...formData, file_url: null });
        habitId = data.id;
      }
      if (selectedFile && habitId) {
        const fileData = new FormData();
        fileData.append('file', selectedFile);
        await api.post(`/files/upload/${habitId}`, fileData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      await fetchHabits();
      closeModal();
    } catch (err) { alert(err.response?.data?.error || 'Ошибка сохранения'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить привычку и привязанный файл?')) return;
    try {
      await api.delete(`/habits/${id}`);
      fetchHabits();
      closeModal();
    } catch (err) { alert(err.response?.data?.error); }
  };

  const toggleToday = async (habitId) => {
    const today = new Date().toISOString().split('T')[0];
    const habit = habits.find(h => h.id === habitId);
    const newStatus = habit.today_status === 'completed' ? 'skipped' : 'completed';
    try {
      await api.post('/logs', { habit_id: habitId, log_date: today, status: newStatus });
      fetchHabits();
    } catch (err) { alert('Не удалось отметить'); }
  };

  const openModal = (habit = null) => {
    setEditHabit(habit);
    setSelectedFile(null);
    setFormData(habit ? {
      title: habit.title, description: habit.description || '',
      frequency: habit.frequency, start_date: habit.start_date?.split('T')[0] || new Date().toISOString().split('T')[0]
    } : { title: '', description: '', frequency: 'daily', start_date: new Date().toISOString().split('T')[0] });
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditHabit(null); setSelectedFile(null); };

  const todayHabits = habits.filter(isDueToday);
  const completedToday = todayHabits.filter(h => h.today_status === 'completed').length;
  const progress = todayHabits.length ? Math.round((completedToday / todayHabits.length) * 100) : 0;

  if (loading) return <div style={{ padding: '100px', textAlign: 'center', fontSize: '24px' }}>Загрузка...</div>;

  return (
    <div style={{ background: 'var(--bg-card-pink)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div style={{ display: 'flex', gap: '20px' }}>
          <span className="nav-link active">Мои привычки</span>
          <span className="nav-link" onClick={() => window.location.href = '/analytics'}>Статистика</span>
          {user?.role === 'admin' && <span className="nav-link" onClick={() => window.location.href = '/admin'}>Админ панель</span>}
          <span className="nav-link" onClick={() => window.location.href = '/profile'}>Личный кабинет</span>
        </div>
        <span className="nav-link light" onClick={() => window.location.href = '/login'}>Выйти</span>
      </header>

      <div style={{ flex: 1, padding: '32px 48px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <h1 style={{ fontSize: 'var(--font-heading)', color: 'var(--text-primary)', marginBottom: '12px' }}>
              Привет, {user?.full_name?.split(' ')[0] || 'пользователь'}!
            </h1>
            <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
              <div>
                <p style={{ fontSize: 'var(--font-subheading)', marginBottom: '4px' }}>Выполнено сегодня:</p>
                <p style={{ fontSize: 'var(--font-subheading)', fontWeight: 600 }}>{completedToday}/{todayHabits.length}</p>
              </div>
              <div>
                <p style={{ fontSize: 'var(--font-subheading)', marginBottom: '4px' }}>Прогресс:</p>
                <p style={{ fontSize: 'var(--font-subheading)', fontWeight: 600 }}>{progress}%</p>
              </div>
            </div>
          </div>
          <button className="btn-secondary" onClick={() => openModal()}>+ Добавить привычку</button>
        </div>

        {/* БЛОК 1: НА СЕГОДНЯ */}
        <div className="card" style={{ background: 'var(--bg-card-mint)', padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: 'var(--font-heading)', color: 'var(--text-primary)', margin: 0 }}>Сегодня ({todayHabits.length})</h2>
          </div>
          {todayHabits.length === 0 ? (
            <p style={{ fontSize: '22px', opacity: 0.7, textAlign: 'center', padding: '30px' }}>На сегодня нет запланированных привычек</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {todayHabits.map(habit => (
                <div key={habit.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 16px', background: 'rgba(91, 107, 104, 0.08)', borderRadius: '20px' }}>
                  <button onClick={() => toggleToday(habit.id)}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid var(--border-color)', background: habit.today_status === 'completed' ? 'var(--bg-input)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                    {habit.today_status === 'completed' && <span style={{ color: 'var(--text-light)', fontSize: '24px' }}>✓</span>}
                  </button>
                  <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => openModal(habit)}>
                    <span style={{ fontSize: 'var(--font-subheading)', color: 'var(--text-primary)', textDecoration: habit.today_status === 'completed' ? 'line-through' : 'none' }}>
                      {habit.title}
                    </span>
                    <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>{habit.description}</div>
                  </div>
                  {habit.file_url && <a href={habit.file_url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '16px', color: 'var(--bg-input)', textDecoration: 'underline' }}>📎</a>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* БЛОК 2: ВСЕ ПРИВЫЧКИ */}
        <div className="card" style={{ background: 'var(--bg-card-mint)', padding: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: 'var(--font-heading)', color: 'var(--text-primary)', margin: 0 }}>Все привычки ({habits.length})</h2>
            <button className="btn-secondary" onClick={() => openModal()}>+ Добавить</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {habits.map(habit => (
              <div key={habit.id} style={{ padding: '16px', background: 'rgba(91, 107, 104, 0.08)', borderRadius: '20px', cursor: 'pointer', transition: '0.2s' }}
                onClick={() => openModal(habit)}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(91, 107, 104, 0.15)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(91, 107, 104, 0.08)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '20px', fontWeight: 500, color: 'var(--text-primary)' }}>{habit.title}</span>
                  <span style={{ fontSize: '14px', color: 'var(--text-muted)', background: 'rgba(78,90,88,0.1)', padding: '4px 10px', borderRadius: '12px' }}>
                    {habit.frequency === 'daily' ? 'Каждый день' : habit.frequency === 'every-2-days' ? 'Каждые 2 дня' : 'Раз в неделю'}
                  </span>
                </div>
                {habit.description && <div style={{ fontSize: '15px', color: 'var(--text-muted)', marginTop: '8px' }}>{habit.description}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* МОДАЛЬНОЕ ОКНО */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: 'var(--font-heading)', color: 'var(--text-primary)', margin: 0 }}>
                {editHabit ? 'Редактировать' : 'Новая привычка'}
              </h2>
              <button onClick={closeModal} style={{ fontSize: '32px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)' }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={{ fontSize: '26px', color: 'var(--text-primary)', display: 'block', marginBottom: '10px' }}>Название:</label>
                <input type="text" className="input-field" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div>
                <label style={{ fontSize: '26px', color: 'var(--text-primary)', display: 'block', marginBottom: '10px' }}>Описание:</label>
                <input type="text" className="input-field" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div>
                <label style={{ fontSize: '26px', color: 'var(--text-primary)', display: 'block', marginBottom: '14px' }}>Периодичность:</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {['daily', 'every-2-days', 'weekly'].map(freq => (
                    <label key={freq} style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '24px' }}>
                      <input type="radio" name="frequency" value={freq} checked={formData.frequency === freq} onChange={e => setFormData({...formData, frequency: e.target.value})} />
                      {freq === 'daily' ? 'Каждый день' : freq === 'every-2-days' ? 'Каждые 2 дня' : 'Каждую неделю'}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontSize: '26px', color: 'var(--text-primary)', display: 'block', marginBottom: '10px' }}>Прикрепить файл (jpg, png, pdf, ≤5MB):</label>
                <input type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => setSelectedFile(e.target.files[0])} style={{ fontSize: '20px', color: 'var(--text-primary)' }} />
              </div>
              <div style={{ display: 'flex', gap: '20px', marginTop: '16px' }}>
                {editHabit && <button type="button" className="btn-primary" style={{ background: 'transparent', border: '2px solid var(--text-light)', color: 'var(--text-light)', flex: 1 }} onClick={() => handleDelete(editHabit.id)}>Удалить</button>}
                <button type="submit" className="btn-primary" disabled={submitting} style={{ flex: editHabit ? 1 : '100%', maxWidth: editHabit ? 'none' : '240px', marginLeft: 'auto', opacity: submitting ? 0.7 : 1 }}>
                  {submitting ? 'Сохранение...' : (editHabit ? 'Сохранить' : 'Добавить')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}