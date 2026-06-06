const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { upsertLog, getHabitLogs } = require('../controllers/logsController');

router.use(protect);
router.post('/', upsertLog);
router.get('/:habit_id', getHabitLogs);

module.exports = router;