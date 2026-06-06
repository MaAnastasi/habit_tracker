const pool = require('../config/db');

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // 1. Общее количество привычек
    const habitsCount = await pool.query(
      'SELECT COUNT(*)::int as count FROM habits WHERE user_id = $1',
      [userId]
    );

    // 2. Выполнено сегодня
    const todayCompleted = await pool.query(
      'SELECT COUNT(*)::int as count FROM habit_logs WHERE habit_id IN (SELECT id FROM habits WHERE user_id = $1) AND log_date = CURRENT_DATE AND status = \'completed\'',
      [userId]
    );

    // 3. Данные за последние 7 дней для графика
    const weeklyData = await pool.query(
      `SELECT 
         log_date,
         COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
         COUNT(*) as total
       FROM habit_logs 
       JOIN habits ON habit_logs.habit_id = habits.id
       WHERE habits.user_id = $1 
       AND log_date >= CURRENT_DATE - INTERVAL '7 days'
       GROUP BY log_date
       ORDER BY log_date ASC`,
      [userId]
    );

    const totalCompleted = await pool.query(
      'SELECT COUNT(*)::int as count FROM habit_logs WHERE habit_id IN (SELECT id FROM habits WHERE user_id = $1) AND status = \'completed\'',
      [userId]
    );

    const stats = {
      total_habits: habitsCount.rows[0].count,
      completed_today: todayCompleted.rows[0].count,
      total_completed: totalCompleted.rows[0].count,
      weekly_progress: weeklyData.rows
    };

    res.json(stats);
  } catch (err) {
    console.error('Ошибка аналитики:', err);
    res.status(500).json({ error: 'Ошибка получения статистики' });
  }
};