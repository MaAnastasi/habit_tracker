const pool = require('../config/db');

exports.getHabits = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT h.*, 
        (SELECT status FROM habit_logs WHERE habit_id = h.id AND log_date = CURRENT_DATE) as today_status
       FROM habits h 
       WHERE h.user_id = $1 
       ORDER BY h.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Ошибка получения привычек:', err);
    res.status(500).json({ error: 'Ошибка получения привычек' });
  }
};

exports.createHabit = async (req, res) => {
  try {
    const { title, description, frequency, start_date, file_url } = req.body;
    if (!title) return res.status(400).json({ error: 'Название обязательно' });

    const { rows } = await pool.query(
      `INSERT INTO habits (user_id, title, description, frequency, start_date, file_url) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [req.user.id, title, description || null, frequency || 'daily', start_date || new Date().toISOString().split('T')[0], file_url || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error('Ошибка создания привычки:', err);
    res.status(500).json({ error: 'Ошибка создания привычки' });
  }
};

exports.updateHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, frequency, start_date, end_date, file_url } = req.body;
    
    const { rows } = await pool.query(
      `UPDATE habits 
       SET title = $2, description = $3, frequency = $4, start_date = $5, end_date = $6, file_url = $7
       WHERE id = $1 AND user_id = $8 
       RETURNING *`,
      [id, title, description, frequency, start_date, end_date || null, file_url || null, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Привычка не найдена или недоступна' });
    res.json(rows[0]);
  } catch (err) {
    console.error('Ошибка обновления привычки:', err);
    res.status(500).json({ error: 'Ошибка обновления привычки' });
  }
};

exports.deleteHabit = async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `DELETE FROM habits WHERE id = $1 AND user_id = $2 RETURNING id`,
      [id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Привычка не найдена' });
    res.json({ message: 'Привычка удалена' });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка удаления привычки' });
  }
};