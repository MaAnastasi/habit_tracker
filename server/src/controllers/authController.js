const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

exports.register = async (req, res) => {
  try {
    const { full_name, email, password } = req.body;
    const hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (full_name, email, password_hash) 
       VALUES ($1, $2, $3) 
       RETURNING id, full_name, email, role`,
      [full_name, email, hash]
    );

    const token = jwt.sign(
      { id: result.rows[0].id, role: result.rows[0].role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Этот Email уже зарегистрирован' });
    res.status(500).json({ error: 'Ошибка сервера при регистрации' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    
    if (!result.rows[0]) return res.status(400).json({ error: 'Неверный Email или пароль' });
    
    const isValid = await bcrypt.compare(password, result.rows[0].password_hash);
    if (!isValid) return res.status(400).json({ error: 'Неверный Email или пароль' });

    const token = jwt.sign(
      { id: result.rows[0].id, role: result.rows[0].role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: result.rows[0].id,
        full_name: result.rows[0].full_name,
        email: result.rows[0].email,
        role: result.rows[0].role
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Ошибка сервера при входе' });
  }
};

exports.deleteProfile = async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.user.id]);
    res.json({ message: 'Профиль успешно удалён' });
  } catch (err) {
    console.error('Ошибка удаления профиля:', err);
    res.status(500).json({ error: 'Ошибка сервера при удалении' });
  }
};