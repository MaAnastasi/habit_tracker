const pool = require('../config/db');

const uploadFile = async (req, res) => {
  try {
    const { habit_id } = req.params;
    if (!req.file) return res.status(400).json({ error: 'Файл не выбран' });

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

    const habitCheck = await pool.query(
      'SELECT id FROM habits WHERE id = $1 AND user_id = $2',
      [habit_id, req.user.id]
    );
    if (!habitCheck.rows.length) {
      return res.status(403).json({ error: 'Привычка не найдена или доступ запрещён' });
    }

    await pool.query('UPDATE habits SET file_url = $1 WHERE id = $2', [fileUrl, habit_id]);
    
    res.status(200).json({ message: 'Файл успешно загружен', url: fileUrl });
  } catch (err) {
    console.error('Ошибка загрузки файла:', err);
    res.status(500).json({ error: 'Ошибка сервера при загрузке файла' });
  }
};

// Явный экспорт в CommonJS
module.exports = { uploadFile };