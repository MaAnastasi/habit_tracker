const pool = require('../config/db');

exports.upsertLog = async (req, res) => {
  try {
    const { habit_id, log_date, status, notes } = req.body;
    const date = log_date || new Date().toISOString().split('T')[0];

    // Проверяем, что привычка принадлежит пользователю
    const habitCheck = await pool.query('SELECT user_id FROM habits WHERE id = $1', [habit_id]);
    if (!habitCheck.rows.length || habitCheck.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Доступ запрещён' });
    }

    const { rows } = await pool.query(
      `INSERT INTO habit_logs (habit_id, log_date, status, notes) 
       VALUES ($1, $2, $3, $4) 
       ON CONFLICT (habit_id, log_date) 
       DO UPDATE SET status = EXCLUDED.status, notes = EXCLUDED.notes 
       RETURNING *`,
      [habit_id, date, status || 'completed', notes || null]
    );
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка сохранения отметки' });
  }
};

exports.getHabitLogs = async (req, res) => {
  try {
    const { habit_id } = req.params;
    const { rows } = await pool.query(
      `SELECT hl.* FROM habit_logs hl 
       JOIN habits h ON hl.habit_id = h.id 
       WHERE h.id = $1 AND h.user_id = $2 
       ORDER BY hl.log_date DESC`,
      [habit_id, req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Ошибка получения истории' });
  }
};