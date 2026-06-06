const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadFile } = require('../controllers/filesController');

// Маршрут: POST /api/files/upload/:habit_id
router.post('/upload/:habit_id', protect, upload.single('file'), uploadFile);

module.exports = router;