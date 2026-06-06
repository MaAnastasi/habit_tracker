const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getHabits, createHabit, updateHabit, deleteHabit } = require('../controllers/habitsController');

router.use(protect); // Все маршруты защищены
router.route('/')
  .get(getHabits)
  .post(createHabit);

router.route('/:id')
  .put(updateHabit)
  .delete(deleteHabit);

module.exports = router;