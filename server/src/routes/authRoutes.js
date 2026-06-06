const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { register, login, deleteProfile } = require('../controllers/authController');

// Публичные маршруты
router.post('/register', register);
router.post('/login', login);

// Защищённый маршрут (удаление профиля)
router.delete('/me', protect, deleteProfile);

module.exports = router;