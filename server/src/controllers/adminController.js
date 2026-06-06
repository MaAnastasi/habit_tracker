const pool = require('../config/db');

// Мини-статистика
exports.getStats = async (req, res) => {
  try {
    const [usersRes, habitsRes, logsRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int as count FROM users'),
      pool.query('SELECT COUNT(*)::int as count FROM habits'),
      pool.query('SELECT COUNT(*)::int as count FROM habit_logs')
    ]);
    res.json({
      users: usersRes.rows[0].count,
      habits: habitsRes.rows[0].count,
      logs: logsRes.rows[0].count
    });
  } catch (err) {
    console.error('Ошибка статистики:', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// Список пользователей
exports.getUsers = async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    const formatted = rows.map(u => ({
      ...u,
      created_at: new Date(u.created_at).toLocaleDateString('ru-RU')
    }));
    res.json(formatted);
  } catch (err) {
    console.error('Ошибка получения пользователей:', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// Удаление пользователя
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    // Защита: нельзя удалить самого себя
    if (id === req.user.id) {
      return res.status(400).json({ error: 'Нельзя удалить свой аккаунт' });
    }
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Пользователь не найден' });
    
    res.json({ message: 'Пользователь удалён' });
  } catch (err) {
    console.error('Ошибка удаления:', err);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};